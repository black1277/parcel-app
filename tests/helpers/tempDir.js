import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach } from 'node:test';

/** Файлы папки после `parcel build` (для проверки сборки service worker). */
const DIST_FILES = Object.freeze({
  'index.html': '<html><head></head></html>',
  'index.a1b2c3.js': 'console.log("app")',
  'index.d4e5f6.css': 'body{margin:0}',
  'manifest.789abc.webmanifest': '{}',
  'assets/icon-192.png': 'png',
  'index.a1b2c3.js.map': '{"version":3}',
});

/** Записывает файлы { 'путь/от/папки': 'содержимое' } в папку, создавая подпапки. */
export function writeFiles(dir, files) {
  for (const [name, content] of Object.entries(files)) {
    const path = join(dir, name);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, content);
  }
}

/**
 * Временные папки: создаются по запросу, а после каждого теста удаляются сами —
 * try/finally в тестах не нужен. Вызывать один раз на уровне файла.
 *
 *   const tmp = useTempDirs();
 *   test('…', () => { const dir = tmp.make('dist-'); … });
 */
export function useTempDirs() {
  let created = [];

  afterEach(() => {
    for (const dir of created) rmSync(dir, { recursive: true, force: true });
    created = [];
  });

  const make = (prefix = 'test-') => {
    const dir = mkdtempSync(join(tmpdir(), prefix));
    created.push(dir);
    return dir;
  };

  return {
    make,
    /** Имитация папки после сборки; extra добавляет или заменяет файлы. */
    makeDist(extra = {}) {
      const dir = make('dist-');
      writeFiles(dir, { ...DIST_FILES, ...extra });
      return dir;
    },
  };
}
