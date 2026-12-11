import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, test } from 'node:test';
import vm from 'node:vm';
import { renderServiceWorker } from '../../../scripts/service-worker-builder.mjs';

const TEMPLATE = readFileSync(
  new URL('../../../scripts/service-worker.template.js', import.meta.url),
  'utf8',
);
const ORIGIN = 'https://app.test';
const CSS_URL = 'https://fonts.googleapis.com/css2?family=Lora&display=swap';
const FONT_CSS = `
/* cyrillic */
@font-face {
  font-family: 'Lora';
  src: url(https://fonts.gstatic.com/s/lora/cyr.woff2) format('woff2');
  unicode-range: U+0400-045F;
}
/* latin-ext */
@font-face {
  font-family: 'Lora';
  src: url(https://fonts.gstatic.com/s/lora/latin-ext.woff2) format('woff2');
}
/* latin */
@font-face {
  font-family: 'Lora';
  src: url(https://fonts.gstatic.com/s/lora/latin.woff2) format('woff2');
}`;

const config = (overrides = {}) => ({
  version: 'v1',
  precache: ['index.html', 'index.abc.js', 'index.def.css'],
  fontStylesheets: [CSS_URL],
  ...overrides,
});

/** Ответ «как от своего сервера» (у настоящих ответов type === 'basic'). */
const basic = (body, status = 200) => {
  const response = new Response(body, { status });
  Object.defineProperty(response, 'type', { value: 'basic' });
  return response;
};

/**
 * Запускает service worker в песочнице с поддельными caches / fetch.
 * server: { url: body } — что «лежит» на сервере; online=false — сети нет.
 */
function createWorker({ cfg = config(), server = {}, existingCaches = {} } = {}) {
  const state = { online: true, fetched: [], skipped: false, claimed: false };
  const stores = new Map(
    Object.entries(existingCaches).map(([name, files]) => [name, new Map(Object.entries(files))]),
  );

  const urlOf = (input) => (typeof input === 'string' ? input : input.url);
  const stripSearch = (url) => url.split('?')[0];

  function makeCache(map) {
    const find = (request, { ignoreSearch } = {}) => {
      const url = urlOf(request);
      if (map.has(url)) return map.get(url);
      if (ignoreSearch) {
        for (const [key, value] of map) if (stripSearch(key) === stripSearch(url)) return value;
      }
      return undefined;
    };
    return {
      async match(request, options) {
        return find(request, options)?.clone();
      },
      async put(request, response) {
        map.set(urlOf(request), response);
      },
      async addAll(requests) {
        const responses = await Promise.all(
          requests.map(async (request) => {
            const response = await fakeFetch(request);
            if (!response.ok) throw new TypeError(`addAll: ${response.status}`);
            return [urlOf(request), response];
          }),
        );
        for (const [url, response] of responses) map.set(url, response);
      },
    };
  }

  const cachesApi = {
    async open(name) {
      if (!stores.has(name)) stores.set(name, new Map());
      return makeCache(stores.get(name));
    },
    async keys() {
      return [...stores.keys()];
    },
    async delete(name) {
      return stores.delete(name);
    },
  };

  async function fakeFetch(input) {
    const url = urlOf(input);
    state.fetched.push(url);
    if (!state.online) throw new TypeError('Failed to fetch');
    if (!(url in server)) return basic('not found', 404);
    return basic(server[url]);
  }

  const listeners = {};
  const self = {
    location: { href: `${ORIGIN}/sw.js`, origin: ORIGIN },
    addEventListener: (type, handler) => {
      listeners[type] = handler;
    },
    skipWaiting: async () => {
      state.skipped = true;
    },
    clients: {
      claim: async () => {
        state.claimed = true;
      },
    },
  };

  vm.runInNewContext(renderServiceWorker(TEMPLATE, cfg), {
    self,
    caches: cachesApi,
    fetch: fakeFetch,
    Request,
    Response,
    URL,
    Promise,
    setTimeout,
    clearTimeout,
    console,
  });

  async function lifecycle(type) {
    const waits = [];
    listeners[type]({ waitUntil: (promise) => waits.push(promise) });
    await Promise.all(waits);
  }

  /** @returns {Promise<Response | undefined>} undefined — service worker запрос не перехватил */
  async function request(url, { method = 'GET', mode = 'cors' } = {}) {
    const waits = [];
    let responded;
    listeners.fetch({
      request: { url, method, mode },
      respondWith: (promise) => {
        responded = promise;
      },
      waitUntil: (promise) => waits.push(promise),
    });
    const response = responded ? await responded : undefined;
    await Promise.all(waits);
    return response;
  }

  return {
    state,
    stores,
    install: () => lifecycle('install'),
    activate: () => lifecycle('activate'),
    request,
  };
}

const appServer = () => ({
  [`${ORIGIN}/index.html`]: '<html>app</html>',
  [`${ORIGIN}/index.abc.js`]: 'console.log(1)',
  [`${ORIGIN}/index.def.css`]: 'body{}',
  [CSS_URL]: FONT_CSS,
  'https://fonts.gstatic.com/s/lora/cyr.woff2': 'CYR',
  'https://fonts.gstatic.com/s/lora/latin.woff2': 'LATIN',
  'https://fonts.gstatic.com/s/lora/latin-ext.woff2': 'EXT',
});

describe('установка', () => {
  test('все файлы сборки попадают в кэш с версией в имени, адреса — от sw.js', async () => {
    const worker = createWorker({ server: appServer() });
    await worker.install();

    const cache = worker.stores.get('trainer-precache-v1');
    assert.deepEqual(
      [...cache.keys()].sort(),
      [`${ORIGIN}/index.abc.js`, `${ORIGIN}/index.def.css`, `${ORIGIN}/index.html`],
    );
    assert.equal(worker.state.skipped, true, 'новая версия включается без ожидания закрытия вкладок');
  });

  test('шрифты Google — заранее загружаются только латиница и кириллица', async () => {
    const worker = createWorker({ server: appServer() });
    await worker.install();

    const fonts = worker.stores.get('trainer-fonts-v1');
    assert.deepEqual(
      [...fonts.keys()].sort(),
      [
        CSS_URL,
        'https://fonts.gstatic.com/s/lora/cyr.woff2',
        'https://fonts.gstatic.com/s/lora/latin.woff2',
      ].sort(),
    );
  });

  test('недоступные шрифты установку не ломают', async () => {
    const server = appServer();
    delete server[CSS_URL];
    const worker = createWorker({ server });
    await worker.install();
    assert.ok(worker.stores.get('trainer-precache-v1').size === 3);
    assert.equal(worker.state.skipped, true);
  });

  test('если файл приложения не скачался — установка отклоняется (старая версия остаётся)', async () => {
    const server = appServer();
    delete server[`${ORIGIN}/index.abc.js`];
    const worker = createWorker({ server });
    await assert.rejects(worker.install());
    assert.equal(worker.state.skipped, false);
  });
});

describe('активация', () => {
  test('старые версии приложения удаляются, кэш шрифтов и чужие кэши — остаются', async () => {
    const worker = createWorker({
      server: appServer(),
      existingCaches: {
        'trainer-precache-old': { x: new Response('old') },
        'trainer-precache-v1': {},
        'trainer-fonts-v1': {},
        'other-app': {},
      },
    });
    await worker.activate();

    assert.deepEqual(
      [...worker.stores.keys()].sort(),
      ['other-app', 'trainer-fonts-v1', 'trainer-precache-v1'],
    );
    assert.equal(worker.state.claimed, true);
  });
});

describe('страницы и файлы приложения', () => {
  test('без сети: страница, скрипты и стили отдаются из кэша', async () => {
    const worker = createWorker({ server: appServer() });
    await worker.install();
    worker.state.online = false;
    worker.state.fetched.length = 0;

    const page = await worker.request(`${ORIGIN}/`, { mode: 'navigate' });
    assert.equal(await page.text(), '<html>app</html>');
    const script = await worker.request(`${ORIGIN}/index.abc.js`);
    assert.equal(await script.text(), 'console.log(1)');
    const css = await worker.request(`${ORIGIN}/index.def.css?v=2`);
    assert.equal(await css.text(), 'body{}');
    assert.deepEqual(worker.state.fetched, [], 'в сеть никто не ходил');
  });

  test('навигация по любому адресу открывает index.html (SPA)', async () => {
    const worker = createWorker({ server: appServer() });
    await worker.install();
    worker.state.online = false;
    const response = await worker.request(`${ORIGIN}/some/deep/path`, { mode: 'navigate' });
    assert.equal(await response.text(), '<html>app</html>');
  });

  test('файл, которого не было в списке, догружается и дальше доступен без сети', async () => {
    const server = { ...appServer(), [`${ORIGIN}/extra.svg`]: '<svg/>' };
    const worker = createWorker({ server });
    await worker.install();

    const online = await worker.request(`${ORIGIN}/extra.svg`);
    assert.equal(await online.text(), '<svg/>');

    worker.state.online = false;
    const offline = await worker.request(`${ORIGIN}/extra.svg`);
    assert.equal(await offline.text(), '<svg/>');
  });

  test('ошибочные ответы сервера в кэш не попадают', async () => {
    const worker = createWorker({ server: appServer() });
    await worker.install();
    const response = await worker.request(`${ORIGIN}/missing.png`);
    assert.equal(response.status, 404);
    const cached = [...worker.stores.get('trainer-precache-v1').keys()];
    assert.ok(!cached.includes(`${ORIGIN}/missing.png`));
  });

  test('POST и чужие сайты service worker не трогает', async () => {
    const worker = createWorker({ server: appServer() });
    await worker.install();
    assert.equal(await worker.request(`${ORIGIN}/index.html`, { method: 'POST' }), undefined);
    assert.equal(await worker.request('https://github.com/black1277/parcel-app'), undefined);
  });
});

describe('шрифты Google', () => {
  test('шрифты без сети: файлы и css берутся из кэша шрифтов', async () => {
    const worker = createWorker({ server: appServer() });
    await worker.install();
    worker.state.online = false;

    const css = await worker.request(CSS_URL);
    assert.match(await css.text(), /@font-face/);
    const file = await worker.request('https://fonts.gstatic.com/s/lora/cyr.woff2');
    assert.equal(await file.text(), 'CYR');
  });

  test('файл шрифта из кэша не запрашивается заново, а css обновляется в фоне', async () => {
    const worker = createWorker({ server: appServer() });
    await worker.install();
    worker.state.fetched.length = 0;

    await worker.request('https://fonts.gstatic.com/s/lora/latin.woff2');
    assert.deepEqual(worker.state.fetched, [], 'файл шрифта неизменяем — сеть не нужна');

    await worker.request(CSS_URL);
    assert.deepEqual(worker.state.fetched, [CSS_URL], 'стили обновляются в фоне');
  });

  test('шрифт, которого нет в кэше, при первом использовании кэшируется', async () => {
    const worker = createWorker({ server: appServer() });
    await worker.install();

    const extUrl = 'https://fonts.gstatic.com/s/lora/latin-ext.woff2';
    const response = await worker.request(extUrl);
    assert.equal(await response.text(), 'EXT');

    worker.state.online = false;
    assert.equal(await (await worker.request(extUrl)).text(), 'EXT');
  });

  test('шрифт, которого нет в кэше, без сети — ошибка запроса (браузер возьмёт запасной шрифт)', async () => {
    const worker = createWorker({ server: appServer() });
    await worker.install();
    worker.state.online = false;
    await assert.rejects(worker.request('https://fonts.gstatic.com/s/unknown/file.woff2'));
  });
});
