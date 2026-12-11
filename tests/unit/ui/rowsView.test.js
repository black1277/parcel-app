import assert from 'node:assert/strict';
import { beforeEach, describe, test } from 'node:test';
import { ROW_EVENTS } from '../../../src/config/constants.js';
import { renderRows } from '../../../src/ui/views/rowsView.js';
import { renderEntriesCount } from '../../../src/ui/views/statsView.js';
import { useGlobals } from '../../helpers/globals.js';

const globals = useGlobals();
let events;
let nodes;

const fakeElement = () => ({
  dataset: {},
  children: [],
  append(...children) {
    this.children.push(...children);
  },
});

beforeEach(() => {
  events = [];
  nodes = {
    panel: {
      replaceChildren: (...rows) => events.push(['replaceChildren', rows.length]),
      dispatchEvent: (event) => events.push(['dispatchEvent', event.type]),
    },
    entriesCount: { textContent: '' },
  };
  globals.set({ document: { getElementById: (id) => nodes[id], createElement: fakeElement } });
});

describe('renderRows', () => {
  // Регресс: touchActions слушает RENDERED, но событие никто не отправлял,
  // поэтому у новых строк после смены страницы не появлялись кнопки для сенсорных экранов.
  test('сообщает о новых строках событием RENDERED уже после их вставки', () => {
    renderRows([
      { prompt: 'Привет', answer: 'Hello', pattern: null },
      { prompt: 'Пока', answer: 'Bye', pattern: '/bye|goodbye/gm', pageNumber: 2 },
    ]);
    assert.deepEqual(events, [
      ['replaceChildren', 2],
      ['dispatchEvent', ROW_EVENTS.RENDERED],
    ]);
  });
});

describe('renderEntriesCount', () => {
  test('общее количество выражений выводится в панели настроек', () => {
    renderEntriesCount(7);
    assert.equal(nodes.entriesCount.textContent, 'Всего выражений: 7');
  });

  test('большое число разбивается на разряды', () => {
    renderEntriesCount(1234);
    assert.match(nodes.entriesCount.textContent, /^Всего выражений: 1\s234$/);
  });
});
