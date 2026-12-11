import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import {
  BUILT_IN_FONTS,
  FONT_SIZE,
  LANGS,
  MESSAGES,
  MIN_SEARCH_LENGTH,
  MODES,
  SPEECH,
  STORAGE_DEFAULTS,
  STORAGE_FIELDS,
  STORAGE_KEY,
  THEME_BACKGROUNDS,
  THEMES,
} from '../../../src/config/constants.js';

describe('настройки в localStorage', () => {
  test('формат не менялся: под этими ключами уже лежат данные пользователей', () => {
    assert.equal(STORAGE_KEY, 'userData');
    assert.deepEqual(
      { ...STORAGE_FIELDS },
      {
        THEME: 'theme',
        BACKGROUND_COLOR: 'bgColor',
        FADE: 'fade',
        SHOW_TITLE: 'showTitle',
        SHOW_SEARCH: 'showSearch',
        SHOW_FONTS: 'showFonts',
        FONT: 'font',
        COLLAPSED_NAVIGATION: 'links',
        PAGE: 'page',
        FONT_URL: 'urlFonts',
        USER_FONTS: 'userFonts',
        SOUND: 'sound',
      },
    );
  });

  test('значения полей уникальны, константы заморожены', () => {
    const values = Object.values(STORAGE_FIELDS);
    assert.equal(new Set(values).size, values.length);

    for (const frozen of [STORAGE_FIELDS, STORAGE_DEFAULTS, LANGS, MODES, THEMES, THEME_BACKGROUNDS, BUILT_IN_FONTS, FONT_SIZE, SPEECH]) {
      assert.ok(Object.isFrozen(frozen));
    }
  });

  test('значения по умолчанию заданы только для существующих полей', () => {
    const fields = new Set(Object.values(STORAGE_FIELDS));
    for (const key of Object.keys(STORAGE_DEFAULTS)) {
      assert.ok(fields.has(key), `${key} — не поле хранилища`);
    }
  });

  test('по умолчанию: всё включено, светлая тема, первая страница, первый шрифт', () => {
    assert.deepEqual(
      { ...STORAGE_DEFAULTS },
      {
        theme: THEMES.LIGHT,
        fade: true,
        showTitle: true,
        showSearch: true,
        showFonts: true,
        font: BUILT_IN_FONTS[0],
        links: false,
        page: 1,
        sound: true,
      },
    );
  });
});

describe('языки, режимы и темы', () => {
  test('значения совпадают с атрибутами разметки и CSS-классами', () => {
    assert.deepEqual({ ...LANGS }, { RUS: 'rus', ENG: 'eng' });
    assert.deepEqual({ ...MODES }, { TRAIN: 'train', SEARCH: 'search' });
    assert.deepEqual({ ...THEMES }, { LIGHT: 'theme-light', DARK: 'theme-dark' });
  });

  test('фон задан для каждой темы корректным HSL', () => {
    assert.deepEqual(Object.keys(THEME_BACKGROUNDS).sort(), Object.values(THEMES).sort());
    for (const { h, s, l } of Object.values(THEME_BACKGROUNDS)) {
      assert.ok(h >= 0 && h <= 360 && s >= 0 && s <= 100 && l >= 0 && l <= 100);
    }
  });
});

describe('шрифты', () => {
  test('встроенные: уникальные имена, пригодные для id и CSS-класса; первый — по умолчанию', () => {
    assert.equal(BUILT_IN_FONTS[0], 'source');
    assert.equal(new Set(BUILT_IN_FONTS).size, BUILT_IN_FONTS.length);
    for (const font of BUILT_IN_FONTS) assert.match(font, /^[a-z][a-z0-9]*$/);
  });

  test('размер: границы и шаг согласованы', () => {
    assert.ok(FONT_SIZE.MIN < FONT_SIZE.MAX);
    assert.ok(FONT_SIZE.STEP > 0);
    assert.equal(FONT_SIZE.CSS_VARIABLE, '--max_size');
  });
});

describe('тексты и озвучивание', () => {
  test('сообщения (на них опираются e2e-тесты) и минимальная длина поиска', () => {
    assert.equal(MIN_SEARCH_LENGTH, 3);
    assert.equal(MESSAGES.SEARCH_TOO_SHORT, 'Нужно минимум 3 символа для поиска!');
    assert.equal(MESSAGES.NOT_FOUND, 'Ничего не найдено!');
    assert.equal(MESSAGES.NO_PAGE, 'Нет страницы или данных');
    assert.ok(MESSAGES.SEARCH_TOO_SHORT.includes(String(MIN_SEARCH_LENGTH)));
  });

  test('озвучивание задано для обоих языков в допустимых диапазонах', () => {
    assert.deepEqual(Object.keys(SPEECH).sort(), Object.values(LANGS).sort());
    assert.equal(SPEECH[LANGS.ENG].lang, 'en-US');
    assert.equal(SPEECH[LANGS.RUS].lang, 'ru-RU');
    for (const { rate, pitch, volume } of Object.values(SPEECH)) {
      assert.ok(rate >= 0.1 && rate <= 10);
      assert.ok(pitch >= 0 && pitch <= 2);
      assert.ok(volume >= 0 && volume <= 1);
    }
  });
});
