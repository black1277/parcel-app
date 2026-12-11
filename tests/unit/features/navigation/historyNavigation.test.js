import assert from 'node:assert/strict';
import { beforeEach, describe, test } from 'node:test';
import { bindHistoryNavigation } from '../../../../src/features/navigation/historyNavigation.js';
import { useGlobals } from '../../../helpers/globals.js';

/**
 * Подписка приложения на навигацию браузера: hashchange (ссылка пришла в открытое приложение)
 * и popstate («назад/вперёд»).
 */

const globals = useGlobals();
let windowHandlers;
let calls;

beforeEach(() => {
  windowHandlers = {};
  calls = [];
  globals.set({
    document: { addEventListener() {} },
    window: {
      addEventListener: (type, handler) => {
        windowHandlers[type] = handler;
      },
    },
    location: { hash: '' },
  });
  bindHistoryNavigation({
    syncWithLocation: () => calls.push(['syncWithLocation']),
    goToPage: (page, options) => calls.push(['goToPage', page, options]),
  });
});

describe('hashchange', () => {
  test('заново разбирает адрес через trainer.syncWithLocation', () => {
    assert.equal(typeof windowHandlers.hashchange, 'function');
    windowHandlers.hashchange();
    assert.deepEqual(calls, [['syncWithLocation']]);
  });
});

describe('popstate («назад/вперёд»)', () => {
  test('открывает страницу из истории без новой записи', () => {
    windowHandlers.popstate({ state: { page: 7 } });
    assert.deepEqual(calls, [['goToPage', 7, { recordHistory: false }]]);
  });

  test('на записи без номера страницы берёт её из хеша', () => {
    location.hash = '#9';
    windowHandlers.popstate({ state: null });
    assert.deepEqual(calls, [['goToPage', 9, { recordHistory: false }]]);
  });

  test('если номера нет ни в записи, ни в хеше, ничего не открывает', () => {
    location.hash = '#search=hello&lang=eng';
    windowHandlers.popstate({ state: null });
    assert.deepEqual(calls, []);
  });
});
