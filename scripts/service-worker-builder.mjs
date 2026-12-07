/**
 * Сборка service worker из заготовки scripts/service-worker.template.js:
 * находит файлы готовой сборки, считает версию кэша и подставляет настройки в начало файла.
 * Чистые функции вынесены сюда, чтобы их можно было проверить тестами.
 */
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

export const SERVICE_WORKER_FILE = 'sw.js';

/** Файлы сборки, которые в кэш не попадают. */
const EXCLUDED = [/\.map$/, /(^|\/)\.DS_Store$/, /^sw\.js$/];

const FONT_STYLESHEET_PATTERN = /https:\/\/fonts\.googleapis\.com\/css2\?[^"'\s<>]+/g;

/**
 * Все файлы сборки, которые нужно кэшировать: пути с «/» относительно папки сборки, по алфавиту.
 * @param {string} distDir
 * @returns {string[]}
 */
export function listPrecacheFiles(distDir) {
  const walk = (dir) =>
    readdirSync(dir).flatMap((name) => {
      const path = join(dir, name);
      return statSync(path).isDirectory() ? walk(path) : [path];
    });

  return walk(distDir)
    .map((path) => relative(distDir, path).split(sep).join('/'))
    .filter((file) => !EXCLUDED.some((pattern) => pattern.test(file)))
    .sort();
}

/**
 * Версия кэша: меняется при любом изменении файлов сборки или самого service worker.
 * @param {string} distDir
 * @param {string[]} files
 * @param {string} template
 * @returns {string}
 */
export function computeVersion(distDir, files, template) {
  const hash = createHash('sha256').update(template);
  for (const file of files) {
    hash
      .update(file)
      .update('\0')
      .update(readFileSync(join(distDir, file)));
  }
  return hash.digest('hex').slice(0, 12);
}

/**
 * Ссылки на стили Google Fonts, подключённые на странице.
 * @param {string} html
 * @returns {string[]}
 */
export function extractFontStylesheets(html) {
  const found = html.match(FONT_STYLESHEET_PATTERN) ?? [];
  const links = found.map((link) => link.replaceAll('&amp;', '&'));
  return [...new Set(links)];
}

/**
 * @param {string} template текст заготовки service worker
 * @param {{ version: string, precache: string[], fontStylesheets: string[] }} config
 * @returns {string}
 */
export function renderServiceWorker(template, config) {
  return `const SW_CONFIG = ${JSON.stringify(config, null, 2)};\n\n${template}`;
}

/**
 * @param {object} params
 * @param {string} params.distDir папка готовой сборки (в ней обязан быть index.html)
 * @param {string} params.template текст заготовки service worker
 * @returns {{ source: string, config: { version: string, precache: string[], fontStylesheets: string[] } }}
 */
export function buildServiceWorker({ distDir, template }) {
  const precache = listPrecacheFiles(distDir);
  if (!precache.includes('index.html')) {
    throw new Error(`В ${distDir} нет index.html — сначала выполните сборку (npm run build)`);
  }

  const html = readFileSync(join(distDir, 'index.html'), 'utf8');
  const config = {
    version: computeVersion(distDir, precache, template),
    precache,
    fontStylesheets: extractFontStylesheets(html),
  };
  return { source: renderServiceWorker(template, config), config };
}
