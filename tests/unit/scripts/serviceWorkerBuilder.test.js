import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, test } from 'node:test';
import vm from 'node:vm';
import {
  buildServiceWorker,
  computeVersion,
  extractFontStylesheets,
  listPrecacheFiles,
  renderServiceWorker,
} from '../../../scripts/service-worker-builder.mjs';
import { useTempDirs } from '../../helpers/tempDir.js';

/** Сборка service worker по папке после `parcel build` (сама команда — в buildServiceWorkerCli.test.js). */

const TEMPLATE = 'self.addEventListener("install", () => {});\n';
const tmp = useTempDirs();

describe('listPrecacheFiles и computeVersion', () => {
  test('в список кэша попадают все файлы сборки, кроме карт кода и самого sw.js', () => {
    const dist = tmp.makeDist({ 'sw.js': 'старый service worker', '.DS_Store': 'x' });
    assert.deepEqual(listPrecacheFiles(dist), [
      'assets/icon-192.png',
      'index.a1b2c3.js',
      'index.d4e5f6.css',
      'index.html',
      'manifest.789abc.webmanifest',
    ]);
  });

  test('версия стабильна для тех же файлов и меняется при изменении файла или шаблона', () => {
    const dist = tmp.makeDist();
    const files = listPrecacheFiles(dist);
    const version = computeVersion(dist, files, TEMPLATE);
    assert.match(version, /^[0-9a-f]{12}$/);
    assert.equal(computeVersion(dist, files, TEMPLATE), version);

    assert.notEqual(computeVersion(dist, files, `${TEMPLATE}// правка`), version);

    writeFileSync(join(dist, 'index.a1b2c3.js'), 'console.log("changed")');
    assert.notEqual(computeVersion(dist, files, TEMPLATE), version);
  });
});

describe('extractFontStylesheets', () => {
  const quoted =
    '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Lora&amp;family=Fira+Code&amp;display=swap" crossorigin="anonymous">';
  const bare = '<link rel=stylesheet href=https://fonts.googleapis.com/css2?family=Philosopher&display=swap>';

  test('ссылки берутся со страницы: в кавычках (с &amp;) и без кавычек', () => {
    assert.deepEqual(extractFontStylesheets(quoted), [
      'https://fonts.googleapis.com/css2?family=Lora&family=Fira+Code&display=swap',
    ]);
    assert.deepEqual(extractFontStylesheets(bare), [
      'https://fonts.googleapis.com/css2?family=Philosopher&display=swap',
    ]);
  });

  test('дубли убираются, страница без шрифтов даёт пустой список', () => {
    assert.equal(extractFontStylesheets(`${quoted}${quoted}`).length, 1);
    assert.deepEqual(extractFontStylesheets('<p>нет шрифтов</p>'), []);
  });
});

describe('renderServiceWorker и buildServiceWorker', () => {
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
    const dist = tmp.makeDist({
      'index.html':
        '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Lora&display=swap">',
    });
    const { config, source } = buildServiceWorker({ distDir: dist, template: TEMPLATE });

    assert.ok(config.precache.includes('index.html'));
    assert.ok(config.precache.includes('manifest.789abc.webmanifest'));
    assert.ok(!config.precache.some((file) => file.endsWith('.map')));
    assert.deepEqual(config.fontStylesheets, [
      'https://fonts.googleapis.com/css2?family=Lora&display=swap',
    ]);
    assert.ok(source.includes(config.version));
  });

  test('без index.html (сборка не выполнялась) — понятная ошибка', () => {
    assert.throws(
      () => buildServiceWorker({ distDir: tmp.make('empty-'), template: TEMPLATE }),
      /npm run build/,
    );
  });
});
