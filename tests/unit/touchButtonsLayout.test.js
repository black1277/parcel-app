import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

/**
 * Кнопка «+» / 🔊 стоит у правого края и не двигается, когда появляется help:
 * help встаёт левее неё. Проверяется по тексту CSS (браузера в тестах нет).
 */

const read = (relative) =>
  readFileSync(fileURLToPath(new URL(`../../src/${relative}`, import.meta.url)), 'utf8').replace(
    /\/\*[\s\S]*?\*\//g,
    '',
  );

const rowActionCss = read('styles/components/row-action.css');
const helpCss = read('styles/components/help-button.css');

const rule = (css, selector) => {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\:]/g, '\\$&');
  const match = new RegExp(`(?:^|\\})\\s*${escaped}\\s*\\{([^}]*)\\}`).exec(css);
  return match?.[1] ?? null;
};
const px = (body, property) => Number(new RegExp(`${property}:\\s*(\\d+)px`).exec(body)?.[1]);

test('кнопка действия не сдвигается при появлении help', () => {
  assert.doesNotMatch(rowActionCss, /~\s*\.row-action/, 'нет правил, двигающих кнопку действия');
  const body = rule(rowActionCss, '.row-action');
  assert.equal(px(body, 'right'), 8);
});

test('help на сенсорном экране стоит левее кнопки действия и не перекрывает её', () => {
  const action = rule(rowActionCss, '.row-action');
  const help = rule(helpCss, '.editor-wrap:has(.row-action) .help-btn');
  assert.ok(help, 'нет правила для help рядом с кнопкой действия');

  const actionLeftEdge = px(action, 'right') + px(action, 'width');
  assert.ok(px(help, 'right') > actionLeftEdge, 'help начинается левее кнопки действия');
});

test('без кнопки действия help остаётся у правого края', () => {
  assert.equal(px(rule(helpCss, '.help-btn'), 'right'), 10);
});

test('в панели настроек последним стоит блок с общим количеством выражений', () => {
  const html = readFileSync(
    fileURLToPath(new URL('../../src/index.html', import.meta.url)),
    'utf8',
  );
  const panel = html.slice(html.indexOf('<aside class="side-panel">'), html.indexOf('</aside>'));
  const last = panel.trimEnd().split('\n').at(-1).trim();
  assert.match(last, /<p class="side-footer" id="entriesCount"><\/p>/);
});
