import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, mock, test } from 'node:test';
import {
  BUILT_IN_FONTS,
  DEFAULT_USER_FONT,
  STORAGE_FIELDS,
  USER_FONT_CLASS,
} from '../../../../src/config/constants.js';
import { initUserFont } from '../../../../src/features/settings/userFont.js';
import { createTrainer } from '../../../../src/features/trainer/trainer.js';
import { createAppState } from '../../../../src/state/appState.js';
import { createEventTarget } from '../../../helpers/domFakes.js';
import { useGlobals } from '../../../helpers/globals.js';
import { createMemoryStorage } from '../../../helpers/storage.js';

/**
 * Регрессия: выбор своего шрифта (из списка Google Fonts, по кнопке «Применить» или файлом)
 * менял DOM и localStorage, но не state.font. Из-за этого trainer.setFont считал встроенный
 * шрифт «уже выбранным», и повторный клик по нему ничего не делал.
 * Здесь работают настоящие initUserFont, createTrainer и createAppState, а DOM — имитация.
 */

const LOBSTER_URL = 'https://fonts.googleapis.com/css2?family=Lobster&display=swap';
const globals = useGlobals();
let dom;

/** <select> с тем набором свойств, который использует populateSelect. */
function createSelect() {
  const select = createEventTarget({ value: '', options: [], selectedIndex: -1 });
  select.appendChild = (option) => select.options.push(option);
  Object.defineProperty(select, 'innerHTML', {
    set: () => {
      select.options.length = 0;
      select.selectedIndex = -1;
    },
  });
  return select;
}

beforeEach(() => {
  const radios = BUILT_IN_FONTS.map((font) =>
    createEventTarget({ checked: font === 'literata', value: '', files: [] }),
  );
  dom = {
    panel: createEventTarget(),
    fontUrlInput: createEventTarget({ value: '' }),
    applyFontUrl: createEventTarget(),
    fontUpload: createEventTarget({ files: [] }),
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
  globals.set({
    document: {
      getElementById: (id) => byId[id] ?? null,
      querySelectorAll: (selector) => (selector === 'input[name="fonts"]' ? radios : []),
      createElement: () => createEventTarget({ appendChild() {} }),
      head: { appendChild() {} },
      documentElement: {
        style: { setProperty: (name, value) => (dom.cssVariables[name] = value) },
      },
    },
  });
});

afterEach(() => mock.restoreAll());

/** Приложение «как после запуска»: панель с классом шрифта из state, как её рисует shell.js. */
function startApp(initialStorage = {}) {
  const storage = createMemoryStorage(initialStorage);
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

/** Три способа выбрать свой шрифт. */
const CHOOSE_CUSTOM_FONT = {
  'из выпадающего списка': () => {
    dom.savedFonts.value = DEFAULT_USER_FONT.url;
    dom.savedFonts.dispatch('change');
  },
  'кнопкой «Применить шрифт»': () => {
    dom.fontUrlInput.value = LOBSTER_URL;
    dom.applyFontUrl.dispatch('click');
  },
  'файлом с компьютера': () => {
    mock.method(URL, 'createObjectURL', () => 'blob:test');
    dom.fontUpload.dispatch('change', {
      target: { files: [{ name: 'MyFont.ttf' }], closest: () => null },
    });
  },
};

describe('выбор своего шрифта обновляет состояние (исходный баг)', () => {
  for (const [way, choose] of Object.entries(CHOOSE_CUSTOM_FONT)) {
    describe(way, () => {
      test('state, localStorage и панель переключаются на свой шрифт, радиокнопки сняты', () => {
        const { storage, state } = startApp({ [STORAGE_FIELDS.FONT]: 'literata' });
        assert.equal(state.font, 'literata', 'до выбора — встроенный шрифт');
        assert.deepEqual(panelFont(), ['literata']);

        choose();

        assert.equal(state.font, USER_FONT_CLASS);
        assert.equal(storage.get(STORAGE_FIELDS.FONT), USER_FONT_CLASS);
        assert.deepEqual(panelFont(), [USER_FONT_CLASS]);
        assert.ok(dom.radios.every((radio) => radio.checked === false), 'радиокнопки сняты');
      });

      test('после этого клик по встроенному шрифту снова его включает', () => {
        const { storage, state, trainer } = startApp({ [STORAGE_FIELDS.FONT]: 'literata' });
        choose();
        trainer.setFont('literata'); // ровно тот шрифт, что был выбран до своего

        assert.equal(state.font, 'literata');
        assert.deepEqual(panelFont(), ['literata'], 'свой класс снят, встроенный — на месте');
        assert.equal(storage.get(STORAGE_FIELDS.FONT), 'literata');
      });
    });
  }

  test('кнопка «Применить шрифт» задаёт семейство из ссылки', () => {
    startApp();
    CHOOSE_CUSTOM_FONT['кнопкой «Применить шрифт»']();
    assert.equal(dom.cssVariables['--user-font'], 'Lobster');
  });

  test('любой встроенный шрифт после своего тоже включается', () => {
    for (const font of BUILT_IN_FONTS) {
      const { state, trainer } = startApp({ [STORAGE_FIELDS.FONT]: font });
      CHOOSE_CUSTOM_FONT['из выпадающего списка']();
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
    const { options, selectedIndex } = dom.savedFonts;
    assert.equal(options[selectedIndex].value, DEFAULT_USER_FONT.url);
  });
});
