import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, test } from 'node:test';
import {
  BUILT_IN_FONTS,
  DEFAULT_USER_FONT,
  STORAGE_FIELDS,
  USER_FONT_CLASS,
} from '../../src/config/constants.js';
import { initUserFont } from '../../src/features/settings/userFont.js';
import { createTrainer } from '../../src/features/trainer/trainer.js';
import { createAppState } from '../../src/state/appState.js';

/**
 * Регрессия: выбор своего шрифта (из списка Google Fonts, по кнопке «Применить» или файлом)
 * менял DOM и localStorage, но не state.font. Из-за этого trainer.setFont считал встроенный
 * шрифт «уже выбранным», и повторный клик по нему ничего не делал.
 * Здесь работают настоящие initUserFont, createTrainer и createAppState, а DOM — имитация.
 */

const LOBSTER_URL = 'https://fonts.googleapis.com/css2?family=Lobster&display=swap';

function createClassList() {
  const classes = new Set();
  return {
    add: (...names) => names.forEach((name) => classes.add(name)),
    remove: (...names) => names.forEach((name) => classes.delete(name)),
    contains: (name) => classes.has(name),
    list: () => [...classes],
  };
}

/** Элемент, на который можно повесить обработчики и «нажать» (dispatch). */
function createElement(props = {}) {
  const handlers = {};
  return {
    classList: createClassList(),
    value: '',
    checked: false,
    files: [],
    addEventListener: (type, handler) => {
      handlers[type] = handler;
    },
    dispatch: (type, event = {}) => handlers[type]?.(event),
    ...props,
  };
}

function createSelect() {
  const select = createElement({ options: [], selectedIndex: -1 });
  select.appendChild = (option) => select.options.push(option);
  Object.defineProperty(select, 'innerHTML', {
    set: () => {
      select.options.length = 0;
      select.selectedIndex = -1;
    },
  });
  return select;
}

let originalDocument;
let dom;

beforeEach(() => {
  originalDocument = globalThis.document;
  const radios = BUILT_IN_FONTS.map((font) => createElement({ checked: font === 'literata' }));
  dom = {
    panel: createElement(),
    fontUrlInput: createElement(),
    applyFontUrl: createElement(),
    fontUpload: createElement(),
    savedFonts: createSelect(),
    radios,
    cssVariables: {},
  };
  const byId = {
    panel: dom.panel,
    fontUrlInput: dom.fontUrlInput,
    applyFontUrl: dom.applyFontUrl,
    fontUpload: dom.fontUpload,
    savedFonts: dom.savedFonts,
  };
  globalThis.document = {
    getElementById: (id) => byId[id] ?? null,
    querySelectorAll: (selector) => (selector === 'input[name="fonts"]' ? radios : []),
    createElement: () => createElement({ appendChild() {} }),
    head: { appendChild() {} },
    documentElement: {
      style: { setProperty: (name, value) => (dom.cssVariables[name] = value) },
    },
  };
});

afterEach(() => {
  globalThis.document = originalDocument;
});

function createStorage(initial = {}) {
  const data = new Map(Object.entries(initial));
  return { get: (key) => data.get(key), set: (key, value) => data.set(key, value), data };
}

/** Приложение «как после запуска»: панель с классом шрифта из state, как её рисует shell.js. */
function startApp(initialStorage = {}) {
  const storage = createStorage(initialStorage);
  const state = createAppState(storage);
  dom.panel.classList.add(state.font);

  const trainer = createTrainer({
    pages: [],
    state,
    storage,
    picker: {},
    isFadeEnabled: () => false,
  });
  initUserFont(storage, state);
  return { storage, state, trainer };
}

const panelFont = () => dom.panel.classList.list();

describe('выбор встроенного шрифта после своего (исходный баг)', () => {
  test('выбор из выпадающего списка: state и localStorage обновляются', () => {
    const { storage, state } = startApp({ [STORAGE_FIELDS.FONT]: 'literata' });
    // при старте FONT_URL нет — пользовательский шрифт не применён
    assert.equal(state.font, 'literata');
    assert.deepEqual(panelFont(), ['literata']);

    dom.savedFonts.value = DEFAULT_USER_FONT.url;
    dom.savedFonts.dispatch('change');

    assert.equal(state.font, USER_FONT_CLASS);
    assert.equal(storage.get(STORAGE_FIELDS.FONT), USER_FONT_CLASS);
    assert.deepEqual(panelFont(), [USER_FONT_CLASS]);
    assert.ok(
      dom.radios.every((radio) => radio.checked === false),
      'радиокнопки сняты',
    );
  });

  test('после своего шрифта клик по literata снова включает literata', () => {
    const { storage, state, trainer } = startApp({ [STORAGE_FIELDS.FONT]: 'literata' });

    dom.savedFonts.value = DEFAULT_USER_FONT.url;
    dom.savedFonts.dispatch('change');
    trainer.setFont('literata'); // ровно тот шрифт, что был выбран до пользовательского

    assert.equal(state.font, 'literata');
    assert.deepEqual(
      panelFont(),
      ['literata'],
      'пользовательский класс снят, встроенный — на месте',
    );
    assert.equal(storage.get(STORAGE_FIELDS.FONT), 'literata');
  });

  test('кнопка «Применить шрифт» тоже обновляет состояние', () => {
    const { storage, state, trainer } = startApp({ [STORAGE_FIELDS.FONT]: 'literata' });

    dom.fontUrlInput.value = LOBSTER_URL;
    dom.applyFontUrl.dispatch('click');
    assert.equal(state.font, USER_FONT_CLASS);
    assert.equal(storage.get(STORAGE_FIELDS.FONT), USER_FONT_CLASS);
    assert.equal(dom.cssVariables['--user-font'], 'Lobster');

    trainer.setFont('literata');
    assert.deepEqual(panelFont(), ['literata']);
  });

  test('шрифт из файла тоже обновляет состояние', () => {
    const { storage, state, trainer } = startApp({ [STORAGE_FIELDS.FONT]: 'literata' });
    const originalCreateObjectURL = URL.createObjectURL;
    URL.createObjectURL = () => 'blob:test';
    try {
      dom.fontUpload.dispatch('change', {
        target: { files: [{ name: 'MyFont.ttf' }], closest: () => null },
      });
    } finally {
      URL.createObjectURL = originalCreateObjectURL;
    }
    assert.equal(state.font, USER_FONT_CLASS);
    assert.equal(storage.get(STORAGE_FIELDS.FONT), USER_FONT_CLASS);

    trainer.setFont('literata');
    assert.deepEqual(panelFont(), ['literata']);
  });

  test('любой другой встроенный шрифт после своего тоже включается', () => {
    for (const font of BUILT_IN_FONTS) {
      const { state, trainer } = startApp({ [STORAGE_FIELDS.FONT]: font });
      dom.savedFonts.value = DEFAULT_USER_FONT.url;
      dom.savedFonts.dispatch('change');
      trainer.setFont(font);
      assert.equal(state.font, font, font);
      assert.deepEqual(panelFont(), [font], font);
    }
  });
});

describe('запуск приложения', () => {
  test('выбран встроенный шрифт, а ссылка на Google Font осталась от прошлого сеанса — остаётся встроенный', () => {
    const { state, storage } = startApp({
      [STORAGE_FIELDS.FONT]: 'literata',
      [STORAGE_FIELDS.FONT_URL]: LOBSTER_URL,
    });
    assert.deepEqual(panelFont(), ['literata']);
    assert.equal(state.font, 'literata');
    assert.equal(storage.get(STORAGE_FIELDS.FONT), 'literata', 'выбор не перезаписывается');
  });

  test('старые данные (urlFonts) не мигрируют: список шрифтов в localStorage не создаётся', () => {
    const { storage } = startApp({ [STORAGE_FIELDS.FONT_URL]: LOBSTER_URL });
    assert.equal(storage.get(STORAGE_FIELDS.USER_FONTS), undefined);
    assert.deepEqual(
      dom.savedFonts.options.map((option) => option.value),
      [DEFAULT_USER_FONT.url],
    );
  });

  test('свой шрифт был выбран в прошлый раз — включается, state совпадает с панелью', () => {
    const { state, storage } = startApp({
      [STORAGE_FIELDS.FONT]: USER_FONT_CLASS,
      [STORAGE_FIELDS.FONT_URL]: DEFAULT_USER_FONT.url,
    });
    assert.deepEqual(panelFont(), [USER_FONT_CLASS]);
    assert.equal(state.font, USER_FONT_CLASS);
    assert.equal(storage.get(STORAGE_FIELDS.FONT), USER_FONT_CLASS);
  });

  test('после запуска со своим шрифтом клик по встроенному работает', () => {
    const { state, trainer } = startApp({
      [STORAGE_FIELDS.FONT]: USER_FONT_CLASS,
      [STORAGE_FIELDS.FONT_URL]: DEFAULT_USER_FONT.url,
    });
    trainer.setFont('literata');
    assert.equal(state.font, 'literata');
    assert.deepEqual(panelFont(), ['literata']);
  });

  test('шрифт по умолчанию из списка выделяется в select по последней ссылке', () => {
    startApp({ [STORAGE_FIELDS.FONT_URL]: DEFAULT_USER_FONT.url });
    assert.equal(dom.savedFonts.options[dom.savedFonts.selectedIndex].value, DEFAULT_USER_FONT.url);
  });
});

test('повторный клик по уже включённому встроенному шрифту ничего не меняет', () => {
  const { storage, trainer } = startApp({ [STORAGE_FIELDS.FONT]: 'lora' });
  let writes = 0;
  const originalSet = storage.set;
  storage.set = (...args) => {
    writes += 1;
    return originalSet(...args);
  };
  trainer.setFont('lora');
  assert.equal(writes, 0);
  assert.deepEqual(panelFont(), ['lora']);
});
