import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, test } from 'node:test';
import { SOUND_EFFECTS } from '../../../src/config/sounds.js';
import { ROOT, SRC, listFiles, readProjectFile } from '../../helpers/files.js';

/** PWA-манифест, разметка index.html и то, что связывает код с ресурсами. */

const html = readProjectFile('src', 'index.html');
const manifestPath = join(SRC, 'manifest.webmanifest');
const manifest = JSON.parse(readProjectFile('src', 'manifest.webmanifest'));

/** Размер PNG из заголовка IHDR. */
function pngSize(path) {
  const buffer = readFileSync(path);
  assert.equal(buffer.toString('ascii', 1, 4), 'PNG', `${path} — не PNG`);
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
}

/** Панель настроек: от <aside> до </aside>. */
const settingsPanel = html.slice(html.indexOf('<aside class="side-panel">'), html.indexOf('</aside>'));

describe('манифест', () => {
  test('имя, режим показа, адреса запуска и цвета заданы', () => {
    assert.ok(manifest.name && manifest.short_name);
    assert.equal(manifest.display, 'standalone');
    assert.equal(manifest.start_url, './');
    assert.equal(manifest.scope, './');
    assert.match(manifest.background_color, /^#[0-9a-f]{6}$/i);
    assert.match(manifest.theme_color, /^#[0-9a-f]{6}$/i);
  });

  test('иконки существуют, их размеры совпадают с заявленными', () => {
    const sizes = new Set();
    for (const icon of manifest.icons) {
      const path = join(dirname(manifestPath), icon.src);
      assert.ok(existsSync(path), `нет файла иконки ${icon.src}`);
      const [width, height] = icon.sizes.split('x').map(Number);
      assert.deepEqual(pngSize(path), { width, height }, icon.src);
      sizes.add(`${icon.sizes}:${icon.purpose}`);
    }
    // минимум для установки: 192 и 512, плюс maskable для Android
    assert.ok(sizes.has('192x192:any'));
    assert.ok(sizes.has('512x512:any'));
    assert.ok(sizes.has('512x512:maskable'));
  });
});

describe('index.html', () => {
  test('подключает манифест, цвет темы и иконку для iOS', () => {
    assert.match(html, /<link rel="manifest" href="manifest\.webmanifest"/);
    assert.match(html, /<meta name="theme-color" content="#[0-9a-f]{6}"/i);
    const touchIcon = /<link rel="apple-touch-icon" href="([^"]+)"/.exec(html);
    assert.ok(touchIcon, 'нет apple-touch-icon');
    assert.deepEqual(pngSize(join(SRC, touchIcon[1])), { width: 180, height: 180 });
  });

  test('в панели настроек есть чекбокс «Звук»; его состояние задаёт state.sound, а не разметка', () => {
    assert.match(settingsPanel, /<input[^>]*type="checkbox"[^>]*id="sound"/);
    assert.doesNotMatch(settingsPanel, /id="sound"[^>]*checked/);
    assert.match(settingsPanel, /: Звук/);
  });

  test('последним в панели настроек стоит блок с общим количеством выражений', () => {
    const last = settingsPanel.trimEnd().split('\n').at(-1).trim();
    assert.match(last, /<p class="side-footer" id="entriesCount"><\/p>/);
  });
});

describe('сборка и код', () => {
  test('npm run build после сборки создаёт service worker (postbuild)', () => {
    const pkg = JSON.parse(readProjectFile('package.json'));
    assert.equal(pkg.scripts.postbuild, 'node scripts/build-service-worker.mjs');
    assert.ok(existsSync(join(ROOT, 'scripts', 'service-worker.template.js')));
  });

  test('каждый звуковой эффект где-то подключён в коде приложения', () => {
    const sources = listFiles(SRC, { extension: '.js', skipDirs: ['data'] })
      .filter((path) => !path.endsWith(join('config', 'sounds.js')))
      .map((path) => readFileSync(path, 'utf8'))
      .join('\n');

    const unused = Object.keys(SOUND_EFFECTS).filter(
      (name) => !sources.includes(`SOUND_EFFECTS.${name}`),
    );
    assert.deepEqual(unused, [], `эффекты не используются: ${unused.join(', ')}`);
  });
});
