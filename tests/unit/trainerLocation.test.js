/* eslint-disable no-undef */
import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, test } from 'node:test';
import { STORAGE_FIELDS } from '../../src/config/constants.js';
import { createTrainer } from '../../src/features/trainer/trainer.js';
import { createAppState } from '../../src/state/appState.js';

/**
 * Адрес приложения (#search=…&lang=…, #<страница>) разбирается при запуске (init)
 * и при его изменении в уже открытом приложении (hashchange → syncWithLocation).
 * Регрессия: ссылка поиска, вставленная в открытое приложение (вкладка или окно установленного
 * PWA), ничего не делала — оставалась последняя страница, а результаты появлялись
 * только после перезагрузки. Настоящие createTrainer / createAppState / searchPages,
 * DOM — универсальные заглушки, location и history — имитация.
 */

const PAGES = [
  [{ rus: 'Привет, мир', eng: 'Hello world' }],
  [{ rus: 'Список дел', eng: 'To do list' }],
  [{ rus: 'Он слушает музыку', eng: 'He listens to music' }],
  [{ rus: 'Мы едем домой', eng: 'We go home' }],
  [{ rus: 'Она читает книгу', eng: 'She reads a book' }],
  [{ rus: 'Они играют в футбол', eng: 'They play football' }],
];

/** Заглушка любого DOM-элемента: можно читать/вызывать что угодно, записанные свойства сохраняются. */
function stub(initial = {}) {
  const store = { ...initial };
  const proxy = new Proxy(function () {}, {
    get(_, prop) {
      if (prop in store) return store[prop];
      if (prop === Symbol.iterator) return function* () {};
      if (prop === Symbol.toPrimitive) return () => '';
      if (prop === 'then') return undefined;
      if (prop === 'length') return 0;
      return proxy;
    },
    set(_, prop, value) {
      store[prop] = value;
      return true;
    },
    apply: () => proxy,
  });
  return proxy;
}

let saved;
let nodes;
let historyCalls;

beforeEach(() => {
  saved = {
    document: globalThis.document,
    location: globalThis.location,
    history: globalThis.history,
  };
  nodes = {};
  const byId = (id) => (nodes[id] ??= stub(id === 'search' ? { value: '' } : { checked: false }));
  globalThis.document = {
    getElementById: byId,
    querySelector: () => stub(),
    querySelectorAll: () => [],
    createElement: () => stub(),
    createDocumentFragment: () => stub(),
    createTextNode: () => stub(),
    body: stub(),
  };
  globalThis.location = { hash: '' };
  historyCalls = [];
  const record = (kind) => (state, _title, url) => {
    historyCalls.push({ kind, state, url });
    globalThis.location.hash = url;
  };
  globalThis.history = { replaceState: record('replace'), pushState: record('push') };
});

afterEach(() => {
  for (const [key, value] of Object.entries(saved)) {
    if (value === undefined) delete globalThis[key];
    else globalThis[key] = value;
  }
});

function start({ hash = '', page } = {}) {
  const data = new Map(page === undefined ? [] : [[STORAGE_FIELDS.PAGE, page]]);
  const storage = { get: (key) => data.get(key), set: (key, value) => data.set(key, value) };
  const state = createAppState(storage);
  globalThis.location.hash = hash;
  const trainer = createTrainer({
    pages: PAGES,
    state,
    storage,
    picker: {},
    isFadeEnabled: () => false,
  });
  trainer.init();
  return { trainer, state };
}

const searchBox = () => nodes.search.value;

describe('запуск приложения (init)', () => {
  test('ссылка поиска: язык из ссылки, результаты, сохранённая страница остаётся в навигации', () => {
    const { state } = start({ hash: '#search=list&lang=eng', page: 3 });
    assert.equal(state.mode, 'search');
    assert.equal(state.lang, 'eng');
    assert.equal(nodes.eng.checked, true);
    assert.equal(searchBox(), 'list');
    assert.equal(state.currentPage, 3);
    assert.equal(location.hash, '#search=list&lang=eng');
  });

  test('ссылка на страницу важнее сохранённой', () => {
    const { state } = start({ hash: '#5', page: 2 });
    assert.equal(state.mode, 'train');
    assert.equal(state.currentPage, 5);
    assert.equal(location.hash, '#5');
  });

  test('без ссылки открывается сохранённая страница и адрес приводится к #N', () => {
    const { state } = start({ hash: '', page: 4 });
    assert.equal(state.currentPage, 4);
    assert.equal(location.hash, '#4');
  });

  test('номер страницы за пределами диапазона подрезается', () => {
    assert.equal(start({ hash: '#99' }).state.currentPage, PAGES.length);
  });

  test('пустой запрос (#search=) не оставляет пустой экран: открывается сохранённая страница', () => {
    const { state } = start({ hash: '#search=', page: 2 });
    assert.equal(state.mode, 'train');
    assert.equal(state.currentPage, 2);
  });
});

describe('адрес изменился в уже открытом приложении (hashchange)', () => {
  test('БАГ: ссылка поиска, вставленная в открытое приложение, показывает результаты', () => {
    const { trainer, state } = start({ hash: '#3', page: 3 });
    assert.equal(state.mode, 'train');

    location.hash = '#search=list&lang=eng'; // приложение уже загружено, перезагрузки нет
    trainer.syncWithLocation();

    assert.equal(state.mode, 'search');
    assert.equal(state.lang, 'eng');
    assert.equal(nodes.eng.checked, true);
    assert.equal(searchBox(), 'list');
    assert.equal(state.currentPage, 3, 'страница в навигации не теряется');
  });

  test('тот же адрес повторно (например, после собственного replaceState) ничего не делает', () => {
    const { trainer } = start({ hash: '#search=list&lang=eng' });
    const before = historyCalls.length;
    trainer.syncWithLocation();
    trainer.syncWithLocation();
    assert.equal(historyCalls.length, before);
  });

  test('другой запрос или другой язык — новый поиск', () => {
    const { trainer, state } = start({ hash: '#search=list&lang=eng' });
    location.hash = '#search=music&lang=eng';
    trainer.syncWithLocation();
    assert.equal(searchBox(), 'music');
    assert.equal(location.hash, '#search=music&lang=eng');

    location.hash = '#search=%D0%BC%D0%B8%D1%80&lang=rus';
    trainer.syncWithLocation();
    assert.equal(state.lang, 'rus');
    assert.equal(nodes.rus.checked, true);
    assert.equal(searchBox(), 'мир');
  });

  test('ссылка на страницу выводит из поиска и не пишет новую запись в историю', () => {
    const { trainer, state } = start({ hash: '#search=list&lang=eng', page: 1 });
    const pushes = () => historyCalls.filter((call) => call.kind === 'push').length;

    location.hash = '#5';
    trainer.syncWithLocation();

    assert.equal(state.mode, 'train');
    assert.equal(state.currentPage, 5);
    assert.equal(pushes(), 0);
  });

  test('адрес той же страницы в обычном режиме ничего не перерисовывает', () => {
    const { trainer, state } = start({ hash: '#4' });
    const before = historyCalls.length;
    trainer.syncWithLocation();
    assert.equal(state.currentPage, 4);
    assert.equal(historyCalls.length, before);
  });

  test('мусорные адреса игнорируются', () => {
    const { trainer, state } = start({ hash: '#search=list&lang=eng' });
    for (const junk of ['', '#', '#abc', '#0', '#search=']) {
      location.hash = junk;
      trainer.syncWithLocation();
      assert.equal(state.mode, 'search', JSON.stringify(junk));
      assert.equal(state.currentPage, 1);
    }
  });

  test('страница за пределами диапазона подрезается', () => {
    const { trainer, state } = start({ hash: '#2' });
    location.hash = '#500';
    trainer.syncWithLocation();
    assert.equal(state.currentPage, PAGES.length);
  });
});

test('смена языка в режиме поиска повторяет поиск тем же запросом и обновляет ссылку', () => {
  const { trainer, state } = start({ hash: '#search=music&lang=eng' });
  trainer.setLang('rus');
  assert.equal(state.lang, 'rus');
  assert.equal(location.hash, '#search=music&lang=rus');
  assert.equal(state.mode, 'search');
});
