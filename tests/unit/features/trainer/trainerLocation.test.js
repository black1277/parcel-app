import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { MODES } from '../../../../src/config/constants.js';
import { startTrainer, useTrainerDom } from '../../../helpers/trainerHarness.js';

/**
 * Адрес приложения (#search=…&lang=…, #<страница>) разбирается при запуске (init)
 * и при его изменении в уже открытом приложении (hashchange → syncWithLocation).
 * Регрессия: ссылка поиска, вставленная в открытое приложение (вкладка или окно установленного
 * PWA), ничего не делала — оставалась последняя страница, а результаты появлялись
 * только после перезагрузки. Настоящие createTrainer / createAppState / searchPages,
 * DOM, location и history — стенд из helpers/trainerHarness.js.
 */

const PAGES = [
  [{ rus: 'Привет, мир', eng: 'Hello world' }],
  [{ rus: 'Список дел', eng: 'To do list' }],
  [{ rus: 'Он слушает музыку', eng: 'He listens to music' }],
  [{ rus: 'Мы едем домой', eng: 'We go home' }],
  [{ rus: 'Она читает книгу', eng: 'She reads a book' }],
  [{ rus: 'Они играют в футбол', eng: 'They play football' }],
];

const dom = useTrainerDom();
const start = (options) => startTrainer({ pages: PAGES, ...options });

const searchBox = () => dom.nodes.search.value;

describe('запуск приложения (init)', () => {
  test('ссылка поиска: язык из ссылки, результаты, сохранённая страница остаётся в навигации', () => {
    const { state } = start({ hash: '#search=list&lang=eng', page: 3 });
    assert.equal(state.mode, MODES.SEARCH);
    assert.equal(state.lang, 'eng');
    assert.equal(dom.nodes.eng.checked, true);
    assert.equal(searchBox(), 'list');
    assert.equal(state.currentPage, 3);
    assert.equal(location.hash, '#search=list&lang=eng');
  });

  test('ссылка на страницу важнее сохранённой', () => {
    const { state } = start({ hash: '#5', page: 2 });
    assert.equal(state.mode, MODES.TRAIN);
    assert.equal(state.currentPage, 5);
    assert.equal(location.hash, '#5');
  });

  test('номер страницы за пределами диапазона подрезается', () => {
    assert.equal(start({ hash: '#99' }).state.currentPage, PAGES.length);
  });

  test('пустой запрос (#search=) не оставляет пустой экран: открывается сохранённая страница', () => {
    const { state } = start({ hash: '#search=', page: 2 });
    assert.equal(state.mode, MODES.TRAIN);
    assert.equal(state.currentPage, 2);
  });
});

describe('адрес изменился в уже открытом приложении (hashchange)', () => {
  test('БАГ: ссылка поиска, вставленная в открытое приложение, показывает результаты', () => {
    const { trainer, state } = start({ hash: '#3', page: 3 });
    assert.equal(state.mode, MODES.TRAIN);

    location.hash = '#search=list&lang=eng'; // приложение уже загружено, перезагрузки нет
    trainer.syncWithLocation();

    assert.equal(state.mode, MODES.SEARCH);
    assert.equal(state.lang, 'eng');
    assert.equal(dom.nodes.eng.checked, true);
    assert.equal(searchBox(), 'list');
    assert.equal(state.currentPage, 3, 'страница в навигации не теряется');
  });

  test('тот же адрес повторно (например, после собственного replaceState) ничего не делает', () => {
    const { trainer } = start({ hash: '#search=list&lang=eng' });
    const before = dom.historyCalls.length;
    trainer.syncWithLocation();
    trainer.syncWithLocation();
    assert.equal(dom.historyCalls.length, before);
  });

  test('другой запрос или другой язык — новый поиск', () => {
    const { trainer, state } = start({ hash: '#search=list&lang=eng' });
    location.hash = '#search=music&lang=eng';
    trainer.syncWithLocation();
    assert.equal(searchBox(), 'music');
    assert.equal(location.hash, '#search=music&lang=eng');

    location.hash = '#search=%D0%BC%D0%B8%D1%80&lang=rus';
    trainer.syncWithLocation();
    assert.equal(state.lang, 'rus');
    assert.equal(dom.nodes.rus.checked, true);
    assert.equal(searchBox(), 'мир');
  });

  test('ссылка на страницу выводит из поиска и не пишет новую запись в историю', () => {
    const { trainer, state } = start({ hash: '#search=list&lang=eng', page: 1 });
    location.hash = '#5';
    trainer.syncWithLocation();

    assert.equal(state.mode, MODES.TRAIN);
    assert.equal(state.currentPage, 5);
    assert.equal(dom.pushCount(), 0);
  });

  test('адрес той же страницы в обычном режиме ничего не перерисовывает', () => {
    const { trainer, state } = start({ hash: '#4' });
    const before = dom.historyCalls.length;
    trainer.syncWithLocation();
    assert.equal(state.currentPage, 4);
    assert.equal(dom.historyCalls.length, before);
  });

  test('мусорные адреса игнорируются', () => {
    const { trainer, state } = start({ hash: '#search=list&lang=eng' });
    for (const junk of ['', '#', '#abc', '#0', '#search=']) {
      location.hash = junk;
      trainer.syncWithLocation();
      assert.equal(state.mode, MODES.SEARCH, JSON.stringify(junk));
      assert.equal(state.currentPage, 1);
    }
  });

  test('страница за пределами диапазона подрезается', () => {
    const { trainer, state } = start({ hash: '#2' });
    location.hash = '#500';
    trainer.syncWithLocation();
    assert.equal(state.currentPage, PAGES.length);
  });
});

describe('смена языка в режиме поиска', () => {
  test('повторяет поиск тем же запросом и обновляет ссылку', () => {
    const { trainer, state } = start({ hash: '#search=music&lang=eng' });
    trainer.setLang('rus');
    assert.equal(state.lang, 'rus');
    assert.equal(location.hash, '#search=music&lang=rus');
    assert.equal(state.mode, MODES.SEARCH);
  });
});
