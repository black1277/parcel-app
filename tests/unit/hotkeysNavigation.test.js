import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';
import { bindHistoryNavigation } from '../../src/features/navigation/historyNavigation.js';

/**
 * Подписка приложения на навигацию браузера: hashchange (ссылка пришла в открытое приложение)
 * и popstate («назад/вперёд»).
 */

let saved;
let windowHandlers;
let calls;
let trainer;

beforeEach(() => {
  saved = {
    document: globalThis.document,
    window: globalThis.window,
    location: globalThis.location,
  };
  windowHandlers = {};
  calls = [];
  globalThis.document = { addEventListener() {} };
  globalThis.window = {
    addEventListener: (type, handler) => {
      windowHandlers[type] = handler;
    },
  };
  globalThis.location = { hash: '' };
  trainer = {
    syncWithLocation: () => calls.push(['syncWithLocation']),
    goToPage: (page, options) => calls.push(['goToPage', page, options]),
  };
  bindHistoryNavigation(trainer);
});

afterEach(() => {
  for (const [key, value] of Object.entries(saved)) {
    if (value === undefined) delete globalThis[key];
    else globalThis[key] = value;
  }
});

test('hashchange заново разбирает адрес через trainer.syncWithLocation', () => {
  assert.equal(typeof windowHandlers.hashchange, 'function');
  windowHandlers.hashchange();
  assert.deepEqual(calls, [['syncWithLocation']]);
});

test('popstate по-прежнему открывает страницу из истории без новой записи', () => {
  windowHandlers.popstate({ state: { page: 7 } });
  assert.deepEqual(calls, [['goToPage', 7, { recordHistory: false }]]);
});

test('popstate на записи без номера страницы берёт её из хеша', () => {
  // eslint-disable-next-line no-undef
  location.hash = '#9';
  windowHandlers.popstate({ state: null });
  assert.deepEqual(calls, [['goToPage', 9, { recordHistory: false }]]);
});
