/**
 * Service worker: приложение целиком работает без сети.
 *
 * Эту заготовку обрабатывает scripts/build-service-worker.mjs после `parcel build`: перед ней
 * подставляется `const SW_CONFIG = { version, precache, fontStylesheets }` —
 * версия (хеш файлов сборки), список файлов сборки и ссылки на стили Google Fonts со страницы.
 *
 * Стратегии:
 *  - приложение (HTML, JS, CSS, картинки) кэшируется целиком при установке и отдаётся из кэша;
 *    любая навигация получает index.html — приложение одностраничное;
 *  - шрифты Google Fonts кэшируются отдельным кэшем, который переживает обновления приложения:
 *    латиница и кириллица загружаются заранее, остальное — при первом использовании;
 *  - новая версия кэша удаляет старую и включается сразу при следующем открытии приложения.
 */

const PRECACHE_PREFIX = 'trainer-precache-';
const PRECACHE = `${PRECACHE_PREFIX}${SW_CONFIG.version}`;
/** Кэш шрифтов не зависит от версии приложения: шрифты по ссылкам Google не меняются. */
const FONT_CACHE = 'trainer-fonts-v1';

const FONT_STYLES_HOST = 'fonts.googleapis.com';
const FONT_FILES_HOST = 'fonts.gstatic.com';
/** Какие наборы символов шрифтов загружать заранее (в css Google они подписаны комментариями). */
const PREFETCH_SUBSETS = ['latin', 'cyrillic'];
/** Сколько ждать предзагрузку шрифтов при установке, мс; потом установка завершается без неё. */
const FONT_PREFETCH_TIMEOUT_MS = 10000;

const toUrl = (path) => new URL(path, self.location.href).href;
const INDEX_URL = toUrl('index.html');

/**
 * Адреса файлов шрифтов нужных наборов символов из css Google Fonts.
 * @param {string} css
 * @returns {string[]}
 */
function extractFontFileUrls(css) {
  const urls = new Set();
  for (const [, subset, body] of css.matchAll(
    /\/\*\s*([\w-]+)\s*\*\/\s*@font-face\s*\{([^}]*)\}/g,
  )) {
    if (!PREFETCH_SUBSETS.includes(subset)) continue;
    for (const [, url] of body.matchAll(/url\(\s*['"]?([^'")\s]+)['"]?\s*\)/g)) {
      if (new URL(url).hostname === FONT_FILES_HOST) urls.add(url);
    }
  }
  return [...urls];
}

/** Кладёт файл шрифта в кэш, если его там ещё нет. Ошибки сети игнорируются. */
async function cacheFontFile(cache, url) {
  if (await cache.match(url, { ignoreVary: true })) return;
  const response = await fetch(url, { mode: 'cors', credentials: 'omit' });
  if (response.ok) await cache.put(url, response);
}

/** Предзагрузка шрифтов: полезна, но не обязательна — ничего не бросает. */
async function prefetchFonts() {
  try {
    const cache = await caches.open(FONT_CACHE);
    for (const sheetUrl of SW_CONFIG.fontStylesheets) {
      const response = await fetch(sheetUrl, { mode: 'cors', credentials: 'omit' });
      if (!response.ok) continue;
      await cache.put(sheetUrl, response.clone());
      const fileUrls = extractFontFileUrls(await response.text());
      await Promise.allSettled(fileUrls.map((url) => cacheFontFile(cache, url)));
    }
  } catch {
    /* нет сети — шрифты закэшируются при первом использовании */
  }
}

function withTimeout(promise, ms) {
  let timer;
  const timeout = new Promise((resolve) => {
    timer = setTimeout(resolve, ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

/** Копия ответа без истории редиректов: только такой можно отдавать на навигацию. */
function cleanResponse(response) {
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: response.headers,
  });
}

async function install() {
  const cache = await caches.open(PRECACHE);
  // cache: 'reload' — берём файлы с сервера, а не из HTTP-кэша браузера.
  // Не addAll: он следует редиректам и кладёт в кэш ответы с redirected === true,
  // которые запрещено отдавать навигационным запросам (redirect: 'manual').
  await Promise.all(
    SW_CONFIG.precache.map(async (path) => {
      const request = new Request(toUrl(path), { cache: 'reload' });
      const response = await fetch(request);
      if (!response.ok) throw new Error(`Прекэш ${path}: HTTP ${response.status}`);
      await cache.put(request, response.redirected ? cleanResponse(response) : response);
    }),
  );
  await withTimeout(prefetchFonts(), FONT_PREFETCH_TIMEOUT_MS);
  await self.skipWaiting();
}

async function activate() {
  const names = await caches.keys();
  await Promise.all(
    names
      .filter((name) => name.startsWith(PRECACHE_PREFIX) && name !== PRECACHE)
      .map((name) => caches.delete(name)),
  );
  await self.clients.claim();
}

/** Навигация (адрес, обновление страницы, запуск установленного приложения) — всегда index.html. */
async function handleNavigation(request) {
  const cache = await caches.open(PRECACHE);
  return (await cache.match(INDEX_URL)) ?? fetch(request);
}

/** Файлы приложения: из кэша; неизвестные — из сети с добавлением в кэш. */
async function handleAsset(request) {
  const cache = await caches.open(PRECACHE);
  const cached = await cache.match(request, { ignoreSearch: true });
  if (cached) return cached;

  const response = await fetch(request);
  if (response.ok && response.type === 'basic') {
    try {
      await cache.put(request, response.clone());
    } catch {
      /* кэш переполнен — отдаём ответ как есть */
    }
  }
  return response;
}

/** Шрифты: файлы (неизменяемые) — из кэша; css — из кэша с фоновым обновлением. */
async function handleFont(event, url) {
  const { request } = event;
  const cache = await caches.open(FONT_CACHE);
  const cached = await cache.match(request, { ignoreVary: true });
  if (cached && url.hostname === FONT_FILES_HOST) return cached;

  const refresh = fetch(request).then(async (response) => {
    if (response.ok) await cache.put(request, response.clone());
    return response;
  });

  if (cached) {
    event.waitUntil(refresh.catch(() => {}));
    return cached;
  }
  return refresh;
}

self.addEventListener('install', (event) => event.waitUntil(install()));
self.addEventListener('activate', (event) => event.waitUntil(activate()));

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.hostname === FONT_STYLES_HOST || url.hostname === FONT_FILES_HOST) {
    event.respondWith(handleFont(event, url));
  } else if (url.origin !== self.location.origin) {
    // чужие адреса (например, GitHub-ссылка) — обычным способом через сеть
  } else if (request.mode === 'navigate') {
    event.respondWith(handleNavigation(request));
  } else {
    event.respondWith(handleAsset(request));
  }
});
