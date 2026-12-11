import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { BUILT_IN_FONTS, LANGS } from '../../../src/config/constants.js';
import { createAppState } from '../../../src/state/appState.js';
import { storageWith } from '../../helpers/storage.js';

describe('createAppState', () => {
  test('значения по умолчанию при пустом хранилище', () => {
    assert.deepEqual(createAppState(storageWith()), {
      mode: 'train',
      lang: LANGS.RUS,
      font: BUILT_IN_FONTS[0],
      mix: false,
      sound: true,
      collapsedNavigation: false,
      currentPage: 1,
    });
  });

  test('шрифт, режим навигации и звук берутся из сохранённых настроек (ключи font, links, sound)', () => {
    const state = createAppState(storageWith({ font: 'lora', links: true, sound: false }));
    assert.equal(state.font, 'lora');
    assert.equal(state.collapsedNavigation, true);
    assert.equal(state.sound, false);
  });

  test('каждый вызов возвращает независимое состояние', () => {
    const first = createAppState(storageWith());
    const second = createAppState(storageWith());
    first.lang = LANGS.ENG;
    assert.equal(second.lang, LANGS.RUS);
  });
});
