import assert from 'node:assert/strict';
import { beforeEach, describe, test } from 'node:test';
import { STORAGE_FIELDS, THEME_BACKGROUNDS, THEMES } from '../../../../src/config/constants.js';
import { SOUND_EFFECTS } from '../../../../src/config/sounds.js';
import { initTheme } from '../../../../src/features/settings/theme.js';
import { createEventTarget } from '../../../helpers/domFakes.js';
import { useGlobals } from '../../../helpers/globals.js';
import { createMemoryStorage } from '../../../helpers/storage.js';
import { createEvent, createSoundSpy } from '../../../helpers/spies.js';

/** Переключатель светлой и тёмной темы: запоминается, красит фон и озвучивается. */

const globals = useGlobals();
let checkbox;
let themeSwitch;
let html;
let applied;
const backgroundColor = { apply: (color) => applied.push(color) };

beforeEach(() => {
  applied = [];
  html = { className: '' };
  checkbox = createEventTarget({ checked: null });
  themeSwitch = createEventTarget({
    clicks: 0,
    click() {
      this.clicks += 1;
    },
  });
  globals.set({
    document: {
      getElementById: (id) => ({ slider: checkbox, switch: themeSwitch })[id] ?? null,
      documentElement: html,
    },
  });
});

function start(initialStorage = {}) {
  const storage = createMemoryStorage(initialStorage);
  const { sound, played } = createSoundSpy();
  initTheme(storage, backgroundColor, { sound });
  return { storage, played };
}

describe('запуск', () => {
  test('по умолчанию светлая тема: чекбокс включён, класс на <html> не ставится', () => {
    start();
    assert.equal(checkbox.checked, true);
    assert.equal(html.className, '');
  });

  test('сохранённая тёмная тема применяется сразу, чекбокс выключен', () => {
    start({ [STORAGE_FIELDS.THEME]: THEMES.DARK });
    assert.equal(checkbox.checked, false);
    assert.equal(html.className, THEMES.DARK);
  });

  test('неизвестное сохранённое значение считается светлой темой', () => {
    start({ [STORAGE_FIELDS.THEME]: 'theme-neon' });
    assert.equal(checkbox.checked, true);
    assert.equal(html.className, '');
  });

  test('сам запуск ничего не пишет в хранилище, не красит фон и не озвучивает', () => {
    const { storage, played } = start({ [STORAGE_FIELDS.THEME]: THEMES.DARK });
    assert.deepEqual(storage.writes, []);
    assert.deepEqual(applied, []);
    assert.deepEqual(played, []);
  });
});

describe('переключение', () => {
  test('светлая → тёмная: класс, хранилище, фон и звук меняются вместе', () => {
    const { storage, played } = start();
    checkbox.dispatch('change');

    assert.equal(html.className, THEMES.DARK);
    assert.deepEqual(storage.writes, [[STORAGE_FIELDS.THEME, THEMES.DARK]]);
    assert.deepEqual(applied, [THEME_BACKGROUNDS[THEMES.DARK]]);
    assert.deepEqual(played, [SOUND_EFFECTS.THEME_DARK]);
  });

  test('и обратно: тёмная → светлая', () => {
    const { storage, played } = start({ [STORAGE_FIELDS.THEME]: THEMES.DARK });
    checkbox.dispatch('change');

    assert.equal(html.className, THEMES.LIGHT);
    assert.equal(storage.get(STORAGE_FIELDS.THEME), THEMES.LIGHT);
    assert.deepEqual(applied, [THEME_BACKGROUNDS[THEMES.LIGHT]]);
    assert.deepEqual(played, [SOUND_EFFECTS.THEME_LIGHT]);
  });

  test('несколько переключений подряд чередуют темы', () => {
    start();
    const seen = [];
    for (let index = 0; index < 4; index += 1) {
      checkbox.dispatch('change');
      seen.push(html.className);
    }
    assert.deepEqual(seen, [THEMES.DARK, THEMES.LIGHT, THEMES.DARK, THEMES.LIGHT]);
  });

  test('без переданного звука переключается молча', () => {
    initTheme(createMemoryStorage(), backgroundColor);
    assert.doesNotThrow(() => checkbox.dispatch('change'));
    assert.equal(html.className, THEMES.DARK);
  });
});

describe('переключатель с клавиатуры', () => {
  test('Enter и пробел «нажимают» переключатель, страница не прокручивается', () => {
    start();
    for (const key of ['Enter', ' ']) {
      const event = createEvent({ key });
      themeSwitch.dispatch('keydown', event);
      assert.equal(event.defaultPrevented, true, key);
    }
    assert.equal(themeSwitch.clicks, 2);
  });

  test('другие клавиши игнорируются', () => {
    start();
    const event = createEvent({ key: 'a' });
    themeSwitch.dispatch('keydown', event);
    assert.equal(themeSwitch.clicks, 0);
    assert.equal(event.defaultPrevented, false);
  });
});
