import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import {
  buildServiceWorker,
  computeVersion,
  extractFontStylesheets,
  listPrecacheFiles,
  renderServiceWorker,
} from '../../scripts/service-worker-builder.mjs';

const TEMPLATE = 'self.addEventListener("install", () => {});\n';
const CLI = fileURLToPath(new URL('../../scripts/build-service-worker.mjs', import.meta.url));

/** Имитация папки после `parcel build`. */
function makeDist(extra = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'dist-'));
  const files = {
    'index.html': '<html><head></head></html>',
    'index.a1b2c3.js': 'console.log("app")',
    'index.d4e5f6.css': 'body{margin:0}',
    'manifest.789abc.webmanifest': '{}',
    'assets/icon-192.png': 'png',
    'index.a1b2c3.js.map': '{"version":3}',
    ...extra,
  };
  for (const [name, content] of Object.entries(files)) {
    const path = join(dir, name);
    mkdirSync(join(path, '..'), { recursive: true });
    writeFileSync(path, content);
  }
  return dir;
}

const cleanup = (dir) => rmSync(dir, { recursive: true, force: true });

test('в список кэша попадают все файлы сборки, кроме карт кода и самого sw.js', () => {
  const dist = makeDist({ 'sw.js': 'старый service worker', '.DS_Store': 'x' });
  try {
    assert.deepEqual(listPrecacheFiles(dist), [
      'assets/icon-192.png',
      'index.a1b2c3.js',
      'index.d4e5f6.css',
      'index.html',
      'manifest.789abc.webmanifest',
    ]);
  } finally {
    cleanup(dist);
  }
});

test('версия стабильна для тех же файлов и меняется при изменении файла или шаблона', () => {
  const dist = makeDist();
  try {
    const files = listPrecacheFiles(dist);
    const version = computeVersion(dist, files, TEMPLATE);
    assert.match(version, /^[0-9a-f]{12}$/);
    assert.equal(computeVersion(dist, files, TEMPLATE), version);

    assert.notEqual(computeVersion(dist, files, `${TEMPLATE}// правка`), version);

    writeFileSync(join(dist, 'index.a1b2c3.js'), 'console.log("changed")');
    assert.notEqual(computeVersion(dist, files, TEMPLATE), version);
  } finally {
    cleanup(dist);
  }
});

test('ссылки на Google Fonts берутся со страницы: в кавычках, без кавычек, с &amp;', () => {
  const quoted =
    '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Lora&amp;family=Fira+Code&amp;display=swap" crossorigin="anonymous">';
  const bare =
    '<link rel=stylesheet href=https://fonts.googleapis.com/css2?family=Philosopher&display=swap>';

  assert.deepEqual(extractFontStylesheets(quoted), [
    'https://fonts.googleapis.com/css2?family=Lora&family=Fira+Code&display=swap',
  ]);
  assert.deepEqual(extractFontStylesheets(bare), [
    'https://fonts.googleapis.com/css2?family=Philosopher&display=swap',
  ]);
  assert.deepEqual(extractFontStylesheets(`${quoted}${quoted}`).length, 1, 'дубли убираются');
  assert.deepEqual(extractFontStylesheets('<p>нет шрифтов</p>'), []);
});

test('готовый service worker — корректный скрипт, в начале которого лежит SW_CONFIG', () => {
  const config = { version: 'abc', precache: ['index.html'], fontStylesheets: [] };
  const source = renderServiceWorker(TEMPLATE, config);

  const sandbox = { self: { addEventListener() {} } };
  vm.runInNewContext(`${source}\nthis.result = SW_CONFIG;`, sandbox);
  // объект создан в другом контексте vm, поэтому сравниваем через JSON
  assert.deepEqual(JSON.parse(JSON.stringify(sandbox.result)), config);
  assert.ok(source.endsWith(TEMPLATE));
});

test('buildServiceWorker собирает конфигурацию по папке сборки', () => {
  const dist = makeDist({
    'index.html':
      '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Lora&display=swap">',
  });
  try {
    const { config, source } = buildServiceWorker({ distDir: dist, template: TEMPLATE });
    assert.ok(config.precache.includes('index.html'));
    assert.ok(config.precache.includes('manifest.789abc.webmanifest'));
    assert.ok(!config.precache.some((file) => file.endsWith('.map')));
    assert.deepEqual(config.fontStylesheets, [
      'https://fonts.googleapis.com/css2?family=Lora&display=swap',
    ]);
    assert.ok(source.includes(config.version));
  } finally {
    cleanup(dist);
  }
});

test('без index.html (сборка не выполнялась) — понятная ошибка', () => {
  const dir = mkdtempSync(join(tmpdir(), 'empty-'));
  try {
    assert.throws(() => buildServiceWorker({ distDir: dir, template: TEMPLATE }), /npm run build/);
  } finally {
    cleanup(dir);
  }
});

test('команда scripts/build-service-worker.mjs создаёт sw.js рядом с index.html', () => {
  const dist = makeDist();
  try {
    const output = execFileSync(process.execPath, [CLI, dist], { encoding: 'utf8' });
    assert.match(output, /файлов в кэше: 5/);

    const sw = readFileSync(join(dist, 'sw.js'), 'utf8');
    assert.match(sw, /^const SW_CONFIG = /);
    assert.ok(sw.includes('"index.a1b2c3.js"'));

    // повторный запуск не включает прежний sw.js в список кэша
    execFileSync(process.execPath, [CLI, dist]);
    assert.ok(!readFileSync(join(dist, 'sw.js'), 'utf8').includes('"sw.js"'));
  } finally {
    cleanup(dist);
  }
});

test('команда завершается с ошибкой, если папки сборки нет', () => {
  assert.throws(
    () =>
      execFileSync(process.execPath, [CLI, join(tmpdir(), 'no-such-dist-dir')], {
        stdio: 'pipe',
      }),
    (error) => error.status === 1 && /npm run build/.test(String(error.stderr)),
  );
});
