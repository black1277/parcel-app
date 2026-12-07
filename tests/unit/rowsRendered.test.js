import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';
import { ROW_EVENTS } from '../../src/config/constants.js';
import { renderEntriesCount } from '../../src/ui/views/statsView.js';
import { renderRows } from '../../src/ui/views/rowsView.js';

/**
 * Регресс: touchActions слушает событие RENDERED, но его никто не отправлял,
 * поэтому у новых строк после смены страницы не появлялись кнопки для сенсорных экранов.
 */

const fakeElement = () => ({
  dataset: {},
  children: [],
  append(...nodes) {
    this.children.push(...nodes);
  },
});

let saved;
let panel;
let events;

beforeEach(() => {
  saved = globalThis.document;
  events = [];
  panel = {
    replaceChildren: (...nodes) => events.push(['replaceChildren', nodes.length]),
    dispatchEvent: (event) => events.push(['dispatchEvent', event.type]),
  };
  const nodes = { panel, entriesCount: { textContent: '' } };
  globalThis.document = {
    getElementById: (id) => nodes[id],
    createElement: fakeElement,
  };
});

afterEach(() => {
  globalThis.document = saved;
});

test('renderRows сообщает о новых строках событием RENDERED уже после их вставки', () => {
  renderRows([
    { prompt: 'Привет', answer: 'Hello', pattern: null },
    { prompt: 'Пока', answer: 'Bye', pattern: '/bye|goodbye/gm', pageNumber: 2 },
  ]);
  assert.deepEqual(events, [
    ['replaceChildren', 2],
    ['dispatchEvent', ROW_EVENTS.RENDERED],
  ]);
});

test('renderEntriesCount: общее количество выражений выводится в панели настроек', () => {
  renderEntriesCount(7);
  // eslint-disable-next-line no-undef
  assert.equal(document.getElementById('entriesCount').textContent, 'Всего выражений: 7');

  renderEntriesCount(1234);
  // eslint-disable-next-line no-undef
  assert.match(document.getElementById('entriesCount').textContent, /^Всего выражений: 1\s234$/);
});
