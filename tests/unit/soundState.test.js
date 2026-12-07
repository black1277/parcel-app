import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';
import { STORAGE_FIELDS } from '../../src/config/constants.js';
import { SOUND_EFFECTS } from '../../src/config/sounds.js';
import { initSound } from '../../src/features/sound/initSound.js';
import { createTrainer } from '../../src/features/trainer/trainer.js';
import { createSoundService } from '../../src/services/soundService.js';
import { createAppState } from '../../src/state/appState.js';

/**
 * «Звук» — такая же настройка, как язык, шрифт или перемешивание:
 * значение живёт в state.sound, меняется через trainer.setSound и сохраняется в localStorage.
 * DOM здесь имитация, остальное — настоящий код.
 */

let originalDocument;
let checkbox;
let documentListeners;

beforeEach(() => {
  originalDocument = globalThis.document;
  checkbox = { checked: null };
  documentListeners = [];
  globalThis.document = {
    getElementById: (id) => (id === 'sound' ? checkbox : null),
    addEventListener: (type, handler, options) =>
      documentListeners.push({ type, handler, options }),
  };
});

afterEach(() => {
  globalThis.document = originalDocument;
});

function createStorage(initial = {}) {
  const data = new Map(Object.entries(initial));
  const writes = [];
  return {
    get: (key) => data.get(key),
    set: (key, value) => {
      writes.push([key, value]);
      data.set(key, value);
    },
    writes,
  };
}

function setup(initialStorage = {}) {
  const storage = createStorage(initialStorage);
  const state = createAppState(storage);
  const unlocks = [];
  const played = [];
  const sound = {
    play: (effect) => played.push(effect) && true,
    unlock: () => unlocks.push('unlock'),
  };
  const trainer = createTrainer({
    pages: [],
    state,
    storage,
    picker: {},
    isFadeEnabled: () => false,
    sound,
  });
  return { storage, state, trainer, unlocks, played };
}

test('выключение: состояние, чекбокс и localStorage меняются вместе', () => {
  const { storage, state, trainer } = setup();
  assert.equal(state.sound, true);

  trainer.setSound(false);

  assert.equal(state.sound, false);
  assert.equal(checkbox.checked, false);
  assert.deepEqual(storage.writes, [[STORAGE_FIELDS.SOUND, false]]);
});

test('включение: сохраняется, чекбокс обновляется, аудио «будится» (действие пользователя)', () => {
  const { storage, state, trainer, unlocks } = setup({ [STORAGE_FIELDS.SOUND]: false });
  assert.equal(state.sound, false);

  trainer.setSound(true);

  assert.equal(state.sound, true);
  assert.equal(checkbox.checked, true);
  assert.equal(storage.get(STORAGE_FIELDS.SOUND), true);
  assert.deepEqual(unlocks, ['unlock']);
});

test('выключение аудио не «будит»', () => {
  const { trainer, unlocks } = setup();
  trainer.setSound(false);
  assert.deepEqual(unlocks, []);
});

test('то же значение повторно: ничего не пишется и не происходит (как у setFont, setMix)', () => {
  const { storage, trainer, unlocks } = setup();
  trainer.setSound(true);
  assert.deepEqual(storage.writes, []);
  assert.deepEqual(unlocks, []);

  trainer.setSound(false);
  trainer.setSound(false);
  assert.equal(storage.writes.length, 1);
});

test('смена звука сама ничего не озвучивает', () => {
  const { trainer, played } = setup();
  trainer.setSound(false);
  trainer.setSound(true);
  assert.deepEqual(played, []);
});

test('настоящий звуковой сервис слушается state.sound — через trainer, а не через чекбокс', () => {
  const state = createAppState(createStorage());
  const oscillators = [];
  const context = {
    state: 'running',
    currentTime: 0,
    destination: {},
    createGain: () => ({
      gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} },
      connect() {},
    }),
    createOscillator: () => {
      const osc = {
        frequency: { setValueAtTime() {}, exponentialRampToValueAtTime() {} },
        connect() {},
        start() {},
        stop() {},
      };
      oscillators.push(osc);
      return osc;
    },
  };
  const sound = initSound(
    state,
    createSoundService({ isEnabled: () => state.sound, createContext: () => context, files: {} }),
  );
  const trainer = createTrainer({
    pages: [],
    state,
    storage: createStorage(),
    picker: {},
    isFadeEnabled: () => false,
    sound,
  });

  assert.equal(sound.play(SOUND_EFFECTS.PAGE), true);
  trainer.setSound(false);
  assert.equal(sound.play(SOUND_EFFECTS.PAGE), false);
  const countWhenOff = oscillators.length;
  assert.equal(sound.play(SOUND_EFFECTS.PAGE), false);
  assert.equal(oscillators.length, countWhenOff, 'при выключенном звуке осцилляторы не создаются');

  trainer.setSound(true);
  assert.equal(sound.play(SOUND_EFFECTS.PAGE), true);
});

test('initSound: аудио «будится» первым действием пользователя (один раз на каждый тип события)', () => {
  const state = createAppState(createStorage());
  let unlocks = 0;
  const service = { play: () => true, unlock: () => unlocks++ };

  assert.equal(initSound(state, service), service);
  assert.deepEqual(
    documentListeners.map(({ type }) => type),
    ['pointerdown', 'keydown', 'touchend'],
  );
  for (const { options } of documentListeners) {
    assert.deepEqual(options, { once: true, passive: true, capture: true });
  }
  documentListeners[0].handler();
  assert.equal(unlocks, 1);
});
