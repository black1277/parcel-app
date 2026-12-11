import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { STORAGE_FIELDS } from '../../../src/config/constants.js';
import { createUserStorage, readSetting } from '../../../src/services/storage.js';
import { storageWith } from '../../helpers/storage.js';

function fakeBackend(initial = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, value),
    removeItem: (key) => data.delete(key),
  };
}

describe('createUserStorage', () => {
  test('хранит значения одним JSON-объектом под ключом userData', () => {
    const backend = fakeBackend();
    const storage = createUserStorage(() => backend);
    storage.set('page', 7);
    storage.set('fade', false);

    assert.deepEqual(JSON.parse(backend.getItem('userData')), { page: 7, fade: false });
    assert.equal(storage.get('page'), 7);
    assert.equal(storage.get('missing'), undefined);
  });

  test('битый JSON не ломает чтение', (t) => {
    t.mock.method(console, 'error', () => {});
    const storage = createUserStorage(() => fakeBackend({ userData: '{oops' }));
    assert.equal(storage.get('page'), undefined);
  });

  test('clear удаляет все настройки', () => {
    const storage = createUserStorage(() => fakeBackend());
    storage.set('page', 3);
    storage.clear();
    assert.equal(storage.get('page'), undefined);
  });
});

describe('readSetting', () => {
  test('пустое хранилище даёт значение по умолчанию', () => {
    assert.equal(readSetting(storageWith(), STORAGE_FIELDS.SOUND), true);
    assert.equal(readSetting(storageWith(), STORAGE_FIELDS.PAGE), 1);
  });

  test('сохранённые false и 0 не заменяются значением по умолчанию', () => {
    assert.equal(readSetting(storageWith({ sound: false }), STORAGE_FIELDS.SOUND), false);
    assert.equal(readSetting(storageWith({ page: 0 }), STORAGE_FIELDS.PAGE), 0);
  });

  test('у поля без значения по умолчанию — undefined', () => {
    assert.equal(readSetting(storageWith(), STORAGE_FIELDS.USER_FONTS), undefined);
  });
});
