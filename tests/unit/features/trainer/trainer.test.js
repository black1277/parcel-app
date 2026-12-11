import assert from 'node:assert/strict';
import { afterEach, describe, mock, test } from 'node:test';
import {
  FADE_DELAY_MS,
  MESSAGES,
  MODES,
  STORAGE_FIELDS,
} from '../../../../src/config/constants.js';
import { SOUND_EFFECTS } from '../../../../src/config/sounds.js';
import { createTrainer } from '../../../../src/features/trainer/trainer.js';
import { createAppState } from '../../../../src/state/appState.js';
import { startTrainer, useTrainerDom } from '../../../helpers/trainerHarness.js';

/**
 * Контроллер тренажёра: страницы, поиск, настройки, звуки, сохранение в хранилище и историю.
 * Настоящие createTrainer / createAppState / views, DOM — заглушки из helpers/trainerHarness.js,
 * которые записывают то, что в них отрисовали. Разбор адреса (#search=…) проверяет
 * trainerLocation.test.js, настройку «Звук» — features/sound/soundSetting.test.js.
 */

const PAGES = [
  [
    { rus: 'Привет, мир', eng: 'Hello world' },
    { rus: 'Как дела', eng: 'How are you' },
  ],
  [{ rus: 'Список дел', eng: 'To do list' }],
  [{ rus: 'Он слушает музыку', eng: 'He listens to music' }],
  [{ rus: 'Мы едем домой', eng: 'We go home' }],
];

const dom = useTrainerDom();
const start = (options) => startTrainer({ pages: PAGES, ...options });

afterEach(() => mock.timers.reset());

describe('запуск', () => {
  test('показывает сохранённую страницу и записывает её номер в адрес', () => {
    const { state } = start({ page: 3 });
    assert.equal(state.currentPage, 3);
    assert.deepEqual(dom.answersShown(), ['He listens to music']);
    assert.deepEqual(dom.lastHistory(), { kind: 'replace', state: { page: 3 }, url: '#3' });
  });

  test('без сохранённой страницы открывается первая', () => {
    const { state } = start();
    assert.equal(state.currentPage, 1);
    assert.deepEqual(dom.answersShown(), ['Hello world', 'How are you']);
  });

  test('сохранённая страница вне диапазона приводится к допустимой', () => {
    assert.equal(start({ page: 99 }).state.currentPage, PAGES.length);
    assert.equal(start({ page: -5 }).state.currentPage, 1);
    assert.equal(start({ page: 'мусор' }).state.currentPage, 1);
  });

  test('звук в чекбоксе соответствует сохранённой настройке', () => {
    start({ stored: { [STORAGE_FIELDS.SOUND]: false } });
    assert.equal(dom.nodes.sound.checked, false);
    start();
    assert.equal(dom.nodes.sound.checked, true);
  });

  test('если данных нет совсем, вместо строк показывается сообщение', () => {
    start({ pages: [] });
    assert.equal(dom.messageShown(), MESSAGES.NO_PAGE);
  });

  test('навигация рисуется по числу страниц, активна текущая', () => {
    start({ page: 2 });
    const links = dom.navigation.at(-1);
    assert.equal(links.length, PAGES.length);
    assert.deepEqual(
      links.filter((link) => link.className.includes('active')).map((link) => link.page),
      ['2'],
    );
  });
});

describe('страницы', () => {
  test('goToPage показывает страницу, сохраняет её, играет звук и добавляет запись в историю', () => {
    const { trainer, state, data, played } = start();
    trainer.goToPage(3);

    assert.equal(state.currentPage, 3);
    assert.deepEqual(dom.answersShown(), ['He listens to music']);
    assert.equal(data.get(STORAGE_FIELDS.PAGE), 3);
    assert.deepEqual(played, [SOUND_EFFECTS.PAGE]);
    assert.deepEqual(dom.lastHistory(), { kind: 'push', state: { page: 3 }, url: '#3' });
  });

  test('переход на уже открытую страницу ничего не делает', () => {
    const { trainer, played } = start();
    const rendered = dom.renders.length;
    const calls = dom.historyCalls.length;
    trainer.goToPage(1);

    assert.equal(dom.renders.length, rendered);
    assert.equal(dom.historyCalls.length, calls);
    assert.deepEqual(played, []);
  });

  test('при навигации браузера (recordHistory: false) запись в историю не добавляется', () => {
    const { trainer, state } = start();
    const calls = dom.historyCalls.length;
    trainer.goToPage(2, { recordHistory: false });

    assert.equal(state.currentPage, 2);
    assert.equal(dom.historyCalls.length, calls);
  });

  test('«предыдущая» и «следующая» не выходят за границы', () => {
    const { trainer, state } = start();
    trainer.goToPreviousPage();
    assert.equal(state.currentPage, 1);

    trainer.goToNextPage();
    assert.equal(state.currentPage, 2);

    trainer.goToPage(PAGES.length);
    trainer.goToNextPage();
    assert.equal(state.currentPage, PAGES.length);

    trainer.goToPreviousPage();
    assert.equal(state.currentPage, PAGES.length - 1);
  });

  test('при смене страницы режим поиска заканчивается и разблокируются переключатели', () => {
    const { trainer, state } = start();
    trainer.setLang('eng');
    trainer.search('hello');
    assert.equal(state.mode, MODES.SEARCH);
    assert.equal(dom.nodes.rus.disabled, true);

    trainer.goToPage(1); // из поиска переход на «ту же» страницу — всё равно возвращает в тренажёр
    assert.equal(state.mode, MODES.TRAIN);
    assert.equal(dom.nodes.rus.disabled, false);
    assert.deepEqual(dom.answersShown(), ['Привет, мир', 'Как дела']);
  });
});

describe('случайная страница', () => {
  const makePicker = (pagesToReturn, { complete = false } = {}) => {
    const queue = [...pagesToReturn];
    return {
      next: () => queue.shift() ?? null,
      progress: { done: 2, total: PAGES.length },
      isCycleComplete: complete,
    };
  };

  test('переходит на страницу от picker и показывает прогресс обхода', () => {
    const { trainer, state } = start({ picker: makePicker([4]) });
    trainer.goToRandomPage();

    assert.equal(state.currentPage, 4);
    assert.deepEqual(dom.progress.at(-1).at(-1), `2/${PAGES.length}`);
  });

  test('когда круг пройден, показывается сообщение вместо прогресса', () => {
    const { trainer } = start({ picker: makePicker([3], { complete: true }) });
    trainer.goToRandomPage();
    assert.deepEqual(dom.progress.at(-1), [MESSAGES.ALL_PAGES_SHOWN]);
  });

  test('если picker страницу не дал (пауза между кругами), страница не меняется', () => {
    const { trainer, state } = start({ picker: makePicker([], { complete: true }) });
    trainer.goToRandomPage();

    assert.equal(state.currentPage, 1);
    assert.deepEqual(dom.progress.at(-1), [MESSAGES.ALL_PAGES_SHOWN]);
  });
});

describe('эффект исчезновения', () => {
  test('при включённом эффекте строки заменяются после паузы, а страница запоминается сразу', () => {
    mock.timers.enable({ apis: ['setTimeout'] });
    const { trainer, data } = start({ fade: true });
    const rendered = dom.renders.length;

    trainer.goToPage(2);
    assert.equal(dom.renders.length, rendered, 'до паузы строки прежние');
    assert.deepEqual(dom.fading.at(-1), ['hide', true]);
    assert.equal(data.get(STORAGE_FIELDS.PAGE), 2);

    mock.timers.tick(FADE_DELAY_MS);
    assert.equal(dom.renders.length, rendered + 1);
    assert.deepEqual(dom.answersShown(), ['To do list']);
    assert.deepEqual(dom.fading.at(-1), ['hide', false]);
  });

  test('быстрое перелистывание не накапливает отрисовки: остаётся последняя страница', () => {
    mock.timers.enable({ apis: ['setTimeout'] });
    const { trainer } = start({ fade: true });
    const rendered = dom.renders.length;

    trainer.goToPage(2);
    mock.timers.tick(FADE_DELAY_MS - 1);
    trainer.goToPage(3);
    mock.timers.tick(FADE_DELAY_MS);

    assert.equal(dom.renders.length, rendered + 1);
    assert.deepEqual(dom.answersShown(), ['He listens to music']);
  });
});

describe('поиск', () => {
  const search = (trainer, query) => {
    dom.nodes.search.value = query;
    trainer.search();
  };

  test('пустой запрос игнорируется', () => {
    const { trainer, played } = start();
    const rendered = dom.renders.length;
    search(trainer, '   ');

    assert.equal(dom.renders.length, rendered);
    assert.deepEqual(played, []);
  });

  test('слишком короткий запрос даёт подсказку и не меняет режим и адрес', () => {
    const { trainer, state } = start();
    const calls = dom.historyCalls.length;
    search(trainer, 'ab');

    assert.equal(dom.messageShown(), MESSAGES.SEARCH_TOO_SHORT);
    assert.equal(state.mode, MODES.TRAIN);
    assert.equal(dom.historyCalls.length, calls);
  });

  test('находит предложения на всех страницах, блокирует переключатели и обновляет ссылку', () => {
    const { trainer, state, played } = start();
    search(trainer, 'ПРИВЕТ');

    assert.equal(state.mode, MODES.SEARCH);
    assert.deepEqual(dom.answersShown(), ['Hello world']);
    assert.equal(dom.nodes.rus.disabled, true);
    assert.equal(dom.nodes.mix.disabled, true);
    assert.deepEqual(played, [SOUND_EFFECTS.SEARCH_OK]);
    assert.equal(dom.lastHistory().kind, 'replace');
    assert.match(dom.lastHistory().url, /^#search=/);
  });

  test('если ничего не найдено, показывается сообщение со своим звуком, ссылка всё равно обновляется', () => {
    const { trainer, played } = start();
    search(trainer, 'zzzzz');

    assert.equal(dom.messageShown(), MESSAGES.NOT_FOUND);
    assert.deepEqual(played, [SOUND_EFFECTS.SEARCH_NO]);
    assert.match(dom.lastHistory().url, /^#search=zzzzz/);
  });

  test('exitSearch возвращает текущую страницу и разблокирует переключатели', () => {
    const { trainer, state } = start({ page: 2 });
    search(trainer, 'ПРИВЕТ');
    trainer.exitSearch();

    assert.equal(state.mode, MODES.TRAIN);
    assert.deepEqual(dom.answersShown(), ['To do list']);
    assert.equal(dom.nodes.rus.disabled, false);
    assert.deepEqual(dom.lastHistory(), { kind: 'push', state: { page: 2 }, url: '#2' });
  });

  test('exitSearch вне поиска ничего не делает', () => {
    const { trainer } = start();
    const rendered = dom.renders.length;
    const calls = dom.historyCalls.length;
    trainer.exitSearch();

    assert.equal(dom.renders.length, rendered);
    assert.equal(dom.historyCalls.length, calls);
  });
});

describe('настройки', () => {
  test('setLang меняет направление, переключатель, звук и перерисовывает страницу', () => {
    const { trainer, state, played } = start();
    trainer.setLang('eng');

    assert.equal(state.lang, 'eng');
    assert.equal(dom.nodes.eng.checked, true);
    assert.deepEqual(dom.answersShown(), ['Привет, мир', 'Как дела']);
    assert.deepEqual(played, [SOUND_EFFECTS.LANGUAGE]);
    assert.deepEqual(dom.lastHistory(), { kind: 'replace', state: { page: 1 }, url: '#1' });
  });

  test('повторный выбор того же языка ничего не делает', () => {
    const { trainer, played } = start();
    const rendered = dom.renders.length;
    trainer.setLang('rus');

    assert.equal(dom.renders.length, rendered);
    assert.deepEqual(played, []);
  });

  test('setMix перерисовывает страницу со звуком, повтор того же значения — нет', () => {
    const { trainer, state, played } = start();
    const rendered = dom.renders.length;
    trainer.setMix(true);

    assert.equal(state.mix, true);
    assert.equal(dom.renders.length, rendered + 1);
    assert.deepEqual(dom.answersShown().sort(), ['Hello world', 'How are you']);
    assert.deepEqual(played, [SOUND_EFFECTS.SHUFFLE]);

    trainer.setMix(true);
    assert.equal(dom.renders.length, rendered + 1);
  });

  test('setFont меняет класс панели, состояние и хранилище, играет звук', () => {
    const { trainer, state, data, played } = start();
    trainer.setFont('lora');

    assert.equal(state.font, 'lora');
    assert.ok(dom.nodes.panel.classList.contains('lora'));
    assert.equal(data.get(STORAGE_FIELDS.FONT), 'lora');
    assert.deepEqual(played, [SOUND_EFFECTS.FONT]);
  });

  test('setFont: новый шрифт заменяет прежний на панели', () => {
    const { trainer } = start();
    trainer.setFont('lora');
    trainer.setFont('vollkorn');

    assert.ok(!dom.nodes.panel.classList.contains('lora'), 'прежний шрифт снят с панели');
    assert.ok(dom.nodes.panel.classList.contains('vollkorn'));
  });

  test('setFont: повторный выбор того же шрифта ничего не делает — ни звука, ни записи', () => {
    const { trainer, storage, played } = start({ stored: { [STORAGE_FIELDS.FONT]: 'lora' } });
    trainer.setFont('lora');

    assert.deepEqual(storage.writes.filter(([key]) => key === STORAGE_FIELDS.FONT), []);
    assert.deepEqual(played, []);
  });

  test('setCollapsedNavigation перерисовывает навигацию только при изменении', () => {
    const many = Array.from({ length: 30 }, (_, index) => [
      { rus: `Предложение ${index}`, eng: `Sentence ${index}` },
    ]);
    const { trainer, state } = start({ pages: many, page: 15 });
    const expanded = dom.navigation.at(-1).length;

    trainer.setCollapsedNavigation(true);
    assert.equal(state.collapsedNavigation, true);
    assert.ok(dom.navigation.at(-1).length < expanded, 'ссылок стало меньше');

    const drawn = dom.navigation.length;
    trainer.setCollapsedNavigation(true);
    assert.equal(dom.navigation.length, drawn);
  });

  test('revealAll играет звук и блокирует кнопку «показать все»', () => {
    const { trainer, played } = start();
    trainer.revealAll();

    assert.deepEqual(played, [SOUND_EFFECTS.SHOW_ALL]);
    assert.equal(dom.nodes.show.disabled, true);
  });
});

describe('без переданного звука', () => {
  test('тренажёр работает молча', () => {
    const storage = { get: () => undefined, set() {} };
    const trainer = createTrainer({
      pages: PAGES,
      state: createAppState(storage),
      storage,
      picker: {},
      isFadeEnabled: () => false,
    });
    trainer.init();
    assert.doesNotThrow(() => {
      trainer.goToNextPage();
      trainer.setLang('eng');
      trainer.setSound(true);
    });
  });
});
