import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';
import { MESSAGES } from '../../src/config/constants.js';
import { showAllPagesShown, showRandomProgress } from '../../src/ui/views/progressView.js';

/**
 * Плашка по центру экрана: каждое показанное сообщение должно запускать CSS-анимацию заново.
 * Для этого класс fadeOpacity снимается, браузер принудительно пересчитывает вёрстку
 * (чтение offsetWidth) и только потом класс возвращается. Порядок шагов записывается в журнал.
 */

let savedDocument;
let log;
let popup;

beforeEach(() => {
  savedDocument = globalThis.document;
  log = [];
  popup = {
    classList: {
      remove: (name) => log.push(`remove:${name}`),
      add: (name) => log.push(`add:${name}`),
    },
    get offsetWidth() {
      log.push('reflow');
      return 0;
    },
    replaceChildren: (...content) => log.push(['content', content]),
  };
  globalThis.document = {
    getElementById: (id) => (id === 'progress' ? popup : null),
    createElement: (tag) => ({ tag, textContent: '' }),
  };
});

afterEach(() => {
  globalThis.document = savedDocument;
});

/** Что показано в плашке: строки как есть, элементы — в виде «тег:текст». */
const shown = () =>
  log
    .find((entry) => Array.isArray(entry))[1]
    .map((item) => (typeof item === 'string' ? item : `${item.tag}:${item.textContent}`));

test('прогресс случайного обхода показывает подпись и «сколько из скольких»', () => {
  showRandomProgress({ done: 3, total: 12 });
  assert.deepEqual(shown(), ['span:Random progress:', 'br:', '3/12']);
});

test('сообщение о пройденном круге берётся из MESSAGES', () => {
  showAllPagesShown();
  assert.deepEqual(shown(), [MESSAGES.ALL_PAGES_SHOWN]);
});

test('анимация запускается заново: снять класс, пересчитать вёрстку, заменить текст, вернуть класс', () => {
  showRandomProgress({ done: 1, total: 2 });
  assert.deepEqual(
    log.map((entry) => (Array.isArray(entry) ? 'content' : entry)),
    ['remove:fadeOpacity', 'reflow', 'content', 'add:fadeOpacity'],
  );
});

test('повторный показ заменяет прежнее содержимое и снова запускает анимацию', () => {
  showRandomProgress({ done: 1, total: 2 });
  showAllPagesShown();
  const actions = log.filter((entry) => typeof entry === 'string');
  assert.equal(actions.filter((entry) => entry === 'reflow').length, 2);
  assert.equal(actions.filter((entry) => entry === 'add:fadeOpacity').length, 2);
});