import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  BUILT_IN_FONTS,
  MODES,
  STORAGE_DEFAULTS,
  STORAGE_FIELDS,
  THEMES,
} from '../../src/config/constants.js';
import { readSetting } from '../../src/services/storage.js';

const storageWith = (data = {}) => ({ get: (key) => data[key] });

test('значения по умолчанию заданы только для существующих полей хранилища', () => {
  const fields = new Set(Object.values(STORAGE_FIELDS));
  for (const key of Object.keys(STORAGE_DEFAULTS)) {
    assert.ok(fields.has(key), `${key} — не поле хранилища`);
  }
  assert.ok(Object.isFrozen(STORAGE_DEFAULTS));
});

test('значения по умолчанию: всё включено, светлая тема, первая страница, первый шрифт', () => {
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

test('readSetting: пустое хранилище даёт значение по умолчанию', () => {
  assert.equal(readSetting(storageWith(), STORAGE_FIELDS.SOUND), true);
  assert.equal(readSetting(storageWith(), STORAGE_FIELDS.PAGE), 1);
});

test('readSetting: сохранённые false и 0 не заменяются значением по умолчанию', () => {
  assert.equal(readSetting(storageWith({ sound: false }), STORAGE_FIELDS.SOUND), false);
  assert.equal(readSetting(storageWith({ page: 0 }), STORAGE_FIELDS.PAGE), 0);
});

test('readSetting: у поля без значения по умолчанию — undefined', () => {
  assert.equal(readSetting(storageWith(), STORAGE_FIELDS.USER_FONTS), undefined);
});

test('режимы тренажёра различаются и совпадают со значениями, на которые опираются тесты', () => {
  assert.deepEqual({ ...MODES }, { TRAIN: 'train', SEARCH: 'search' });
});
