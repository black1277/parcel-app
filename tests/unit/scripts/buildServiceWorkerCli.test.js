import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, test } from 'node:test';
import { ROOT, SCRIPTS } from '../../helpers/files.js';
import { useTempDirs, writeFiles } from '../../helpers/tempDir.js';

/**
 * Команда scripts/build-service-worker.mjs, запущенная как отдельный процесс: куда она кладёт
 * sw.js, какую папку берёт без аргумента и как сообщает об ошибках.
 * Саму сборку конфигурации проверяет serviceWorkerBuilder.test.js.
 */

const CLI = join(SCRIPTS, 'build-service-worker.mjs');
const CLI_FILES = ['build-service-worker.mjs', 'service-worker-builder.mjs', 'service-worker.template.js'];
const tmp = useTempDirs();

const run = (cli, args = []) => spawnSync(process.execPath, [cli, ...args], { encoding: 'utf8' });

/**
 * Копия скриптов во временном проекте: путь к проекту команда вычисляет от своего расположения,
 * поэтому так можно проверить чтение package.json, не затрагивая настоящую папку сборки.
 */
function makeProject({ packageJson, distDir }) {
  const root = tmp.make('sw-project-');
  mkdirSync(join(root, 'scripts'));
  for (const file of CLI_FILES) copyFileSync(join(SCRIPTS, file), join(root, 'scripts', file));
  writeFiles(root, { 'package.json': JSON.stringify(packageJson) });
  if (distDir) {
    writeFiles(join(root, distDir), {
      'index.html': '<html><head></head></html>',
      'index.abc123.js': 'console.log("app")',
    });
  }
  return { root, cli: join(root, 'scripts', 'build-service-worker.mjs') };
}

describe('с папкой сборки в аргументе', () => {
  test('создаёт sw.js рядом с index.html; повторный запуск не включает прежний sw.js в кэш', () => {
    const dist = tmp.makeDist();
    const first = run(CLI, [dist]);
    assert.equal(first.status, 0, first.stderr);
    assert.match(first.stdout, /файлов в кэше: 5/);

    const sw = readFileSync(join(dist, 'sw.js'), 'utf8');
    assert.match(sw, /^const SW_CONFIG = /);
    assert.ok(sw.includes('"index.a1b2c3.js"'));

    run(CLI, [dist]);
    assert.ok(!readFileSync(join(dist, 'sw.js'), 'utf8').includes('"sw.js"'));
  });

  test('если папки нет, завершается с ошибкой и подсказывает выполнить npm run build', () => {
    const result = run(CLI, [join(tmp.make('parent-'), 'no-such-dist-dir')]);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /npm run build/);
  });

  test('если в папке нет index.html, сообщает причину и ничего не создаёт', () => {
    const dist = tmp.make('dist-empty-');
    const result = run(CLI, [dist]);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /index\.html/);
    assert.equal(result.stdout, '');
    assert.ok(!existsSync(join(dist, 'sw.js')), 'sw.js не создаётся');
  });
});

describe('без аргумента', () => {
  test('папка сборки берётся из targets.default.distDir в package.json', () => {
    const { root, cli } = makeProject({
      packageJson: { targets: { default: { distDir: './out' } } },
      distDir: 'out',
    });
    const result = run(cli);
    assert.equal(result.status, 0, result.stderr);
    assert.ok(existsSync(join(root, 'out', 'sw.js')), 'sw.js создан в папке из package.json');
    assert.match(result.stdout, /файлов в кэше: 2/);
  });

  test('если в package.json нет targets, используется папка public', () => {
    const { root, cli } = makeProject({ packageJson: {}, distDir: 'public' });
    const result = run(cli);
    assert.equal(result.status, 0, result.stderr);
    assert.ok(existsSync(join(root, 'public', 'sw.js')));
  });

  test('если папки сборки по умолчанию нет, указывает её полный путь и подсказывает npm run build', () => {
    const { root, cli } = makeProject({ packageJson: { targets: { default: { distDir: './out' } } } });
    const result = run(cli);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /npm run build/);
    assert.ok(result.stderr.includes(join(root, 'out')));
  });

  // Настоящая команда без аргумента работает с папкой public проекта: если сборка там уже есть,
  // запуск пересоздал бы её sw.js, поэтому в этом случае тест пропускается.
  test(
    'настоящая команда ищет сборку в public проекта',
    { skip: existsSync(join(ROOT, 'public')) && 'в проекте есть папка public (сборка)' },
    () => {
      const result = run(CLI);
      assert.equal(result.status, 1);
      assert.ok(result.stderr.includes(join(ROOT, 'public')));
    },
  );
});
