import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, mock, test } from 'node:test';
import {
  FADE_DELAY_MS,
  MESSAGES,
  MODES,
  STORAGE_FIELDS,
} from '../../src/config/constants.js';
import { SOUND_EFFECTS } from '../../src/config/sounds.js';
import { createTrainer } from '../../src/features/trainer/trainer.js';
import { createAppState } from '../../src/state/appState.js';

/**
 * Контроллер тренажёра: страницы, поиск, настройки, звуки, сохранение в хранилище и историю.
 * Настоящие createTrainer / createAppState / views, DOM — заглушки, которые записывают
 * то, что в них отрисовали. Разбор адреса (#search=…) отдельно проверяет trainerLocation.test.js.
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

/** Заглушка любого DOM-элемента: читать и вызывать можно что угодно, записанное сохраняется. */
function stub(initial = {}) {
  const store = { ...initial };
  const proxy = new Proxy(function () {}, {
    get(_, prop) {
      if (prop in store) return store[prop];
      if (prop === Symbol.iterator) return function* () {};
      if (prop === Symbol.toPrimitive) return () => '';
      if (prop === 'then') return undefined;
      if (prop === 'length') return 0;
      return proxy;
    },
    set(_, prop, value) {
      store[prop] = value;
      return true;
    },
    apply: () => proxy,
  });
  return proxy;
}

function createClassList() {
  const classes = new Set();
  return {
    add: (...names) => names.forEach((name) => classes.add(name)),
    remove: (...names) => names.forEach((name) => classes.delete(name)),
    contains: (name) => classes.has(name),
    toggle(name, force) {
      const on = force ?? !classes.has(name);
      if (on) classes.add(name);
      else classes.delete(name);
      return on;
    },
  };
}

let saved;
let nodes;
let renders; // каждая отрисовка панели: массив созданных узлов
let navigation; // каждая отрисовка навигации
let progress; // что показано в плашке прогресса
let fading; // как менялся класс hide у body
let historyCalls;

beforeEach(() => {
  saved = {
    document: globalThis.document,
    location: globalThis.location,
    history: globalThis.history,
  };
  renders = [];
  navigation = [];
  progress = [];
  fading = [];
  historyCalls = [];

  nodes = {
    panel: stub({
      classList: createClassList(),
      replaceChildren: (...rows) => renders.push(rows),
    }),
    links: stub({ replaceChildren: (...links) => navigation.push(links) }),
    progress: stub({ replaceChildren: (...content) => progress.push(content) }),
    search: stub({ value: '' }),
  };
  const byId = (id) => (nodes[id] ??= stub({ checked: false, disabled: false }));
  globalThis.document = {
    getElementById: byId,
    querySelector: () => stub(),
    querySelectorAll: () => [],
    createElement: () => stub(),
    createDocumentFragment: () => stub(),
    createTextNode: () => stub(),
    body: stub({ classList: { toggle: (name, on) => fading.push([name, on]) } }),
  };
  globalThis.location = { hash: '' };
  const record = (kind) => (state, _title, url) => {
    historyCalls.push({ kind, state, url });
    globalThis.location.hash = url;
  };
  globalThis.history = { replaceState: record('replace'), pushState: record('push') };
});

afterEach(() => {
  mock.timers.reset();
  for (const [key, value] of Object.entries(saved)) {
    if (value === undefined) delete globalThis[key];
    else globalThis[key] = value;
  }
});

/** Правильные ответы строк последней отрисовки панели. */
const answersShown = () => renders.at(-1).map((row) => row.lang);
/** Текст последнего сообщения вместо строк (renderMessage). */
const messageShown = () => renders.at(-1)[0].textContent;
const lastHistory = () => historyCalls.at(-1);

function start({ pages = PAGES, page, fade = false, picker = {}, stored = {}, hash = '' } = {}) {
  const data = new Map(Object.entries(stored));
  if (page !== undefined) data.set(STORAGE_FIELDS.PAGE, page);
  const storage = { get: (key) => data.get(key), set: (key, value) => data.set(key, value) };
  const state = createAppState(storage);
  globalThis.location.hash = hash; // повторный start() в одном тесте начинает с чистого адреса
  const played = [];
  const unlocks = [];
  const sound = { play: (effect) => played.push(effect), unlock: () => unlocks.push(true) };
  const trainer = createTrainer({
    pages,
    state,
    storage,
    picker,
    isFadeEnabled: () => fade,
    sound,
  });
  trainer.init();
  return { trainer, state, storage, data, played, unlocks };
}

describe('запуск', () => {
  test('показывает сохранённую страницу и записывает её номер в адрес', () => {
    const { state } = start({ page: 3 });
    assert.equal(state.currentPage, 3);
    assert.deepEqual(answersShown(), ['He listens to music']);
    assert.deepEqual(lastHistory(), { kind: 'replace', state: { page: 3 }, url: '#3' });
  });

  test('без сохранённой страницы открывается первая', () => {
    const { state } = start();
    assert.equal(state.currentPage, 1);
    assert.deepEqual(answersShown(), ['Hello world', 'How are you']);
  });

  test('сохранённая страница вне диапазона приводится к допустимой', () => {
    assert.equal(start({ page: 99 }).state.currentPage, PAGES.length);
    assert.equal(start({ page: -5 }).state.currentPage, 1);
    assert.equal(start({ page: 'мусор' }).state.currentPage, 1);
  });

  test('звук в чекбоксе соответствует сохранённой настройке', () => {
    start({ stored: { [STORAGE_FIELDS.SOUND]: false } });
    assert.equal(nodes.sound.checked, false);
    start();
    assert.equal(nodes.sound.checked, true);
  });

  test('если данных нет совсем, вместо строк показывается сообщение', () => {
    start({ pages: [] });
    assert.equal(messageShown(), MESSAGES.NO_PAGE);
  });

  test('навигация рисуется по числу страниц, активна текущая', () => {
    start({ page: 2 });
    const links = navigation.at(-1);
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
    assert.deepEqual(answersShown(), ['He listens to music']);
    assert.equal(data.get(STORAGE_FIELDS.PAGE), 3);
    assert.deepEqual(played, [SOUND_EFFECTS.PAGE]);
    assert.deepEqual(lastHistory(), { kind: 'push', state: { page: 3 }, url: '#3' });
  });

  test('переход на уже открытую страницу ничего не делает', () => {
    const { trainer, played } = start();
    const rendered = renders.length;
    const calls = historyCalls.length;
    trainer.goToPage(1);

    assert.equal(renders.length, rendered);
    assert.equal(historyCalls.length, calls);
    assert.deepEqual(played, []);
  });

  test('при навигации браузера (recordHistory: false) запись в историю не добавляется', () => {
    const { trainer, state } = start();
    const calls = historyCalls.length;
    trainer.goToPage(2, { recordHistory: false });

    assert.equal(state.currentPage, 2);
    assert.equal(historyCalls.length, calls);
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
    assert.equal(nodes.rus.disabled, true);

    trainer.goToPage(1); // из поиска переход на «ту же» страницу — всё равно возвращает в тренажёр
    assert.equal(state.mode, MODES.TRAIN);
    assert.equal(nodes.rus.disabled, false);
    assert.deepEqual(answersShown(), ['Привет, мир', 'Как дела']);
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
    assert.deepEqual(progress.at(-1).at(-1), `2/${PAGES.length}`);
  });

  test('когда круг пройден, показывается сообщение вместо прогресса', () => {
    const { trainer } = start({ picker: makePicker([3], { complete: true }) });
    trainer.goToRandomPage();
    assert.deepEqual(progress.at(-1), [MESSAGES.ALL_PAGES_SHOWN]);
  });

  test('если picker страницу не дал (пауза между кругами), страница не меняется', () => {
    const { trainer, state } = start({ picker: makePicker([], { complete: true }) });
    trainer.goToRandomPage();

    assert.equal(state.currentPage, 1);
    assert.deepEqual(progress.at(-1), [MESSAGES.ALL_PAGES_SHOWN]);
  });
});

describe('эффект исчезновения', () => {
  test('при включённом эффекте строки заменяются после паузы, а страница запоминается сразу', () => {
    mock.timers.enable({ apis: ['setTimeout'] });
    const { trainer, data } = start({ fade: true });
    const rendered = renders.length;

    trainer.goToPage(2);
    assert.equal(renders.length, rendered, 'до паузы строки прежние');
    assert.deepEqual(fading.at(-1), ['hide', true]);
    assert.equal(data.get(STORAGE_FIELDS.PAGE), 2);

    mock.timers.tick(FADE_DELAY_MS);
    assert.equal(renders.length, rendered + 1);
    assert.deepEqual(answersShown(), ['To do list']);
    assert.deepEqual(fading.at(-1), ['hide', false]);
  });

  test('быстрое перелистывание не накапливает отрисовки: остаётся последняя страница', () => {
    mock.timers.enable({ apis: ['setTimeout'] });
    const { trainer } = start({ fade: true });
    const rendered = renders.length;

    trainer.goToPage(2);
    mock.timers.tick(FADE_DELAY_MS - 1);
    trainer.goToPage(3);
    mock.timers.tick(FADE_DELAY_MS);

    assert.equal(renders.length, rendered + 1);
    assert.deepEqual(answersShown(), ['He listens to music']);
  });
});

describe('поиск', () => {
  const search = (trainer, query) => {
    nodes.search.value = query;
    trainer.search();
  };

  test('пустой запрос игнорируется', () => {
    const { trainer, played } = start();
    const rendered = renders.length;
    search(trainer, '   ');

    assert.equal(renders.length, rendered);
    assert.deepEqual(played, []);
  });

  test('слишком короткий запрос даёт подсказку и не меняет режим и адрес', () => {
    const { trainer, state } = start();
    const calls = historyCalls.length;
    search(trainer, 'ab');

    assert.equal(messageShown(), MESSAGES.SEARCH_TOO_SHORT);
    assert.equal(state.mode, MODES.TRAIN);
    assert.equal(historyCalls.length, calls);
  });

  test('находит предложения на всех страницах, блокирует переключатели и обновляет ссылку', () => {
    const { trainer, state, played } = start();
    search(trainer, 'ПРИВЕТ');

    assert.equal(state.mode, MODES.SEARCH);
    assert.deepEqual(answersShown(), ['Hello world']);
    assert.equal(nodes.rus.disabled, true);
    assert.equal(nodes.mix.disabled, true);
    assert.deepEqual(played, [SOUND_EFFECTS.SEARCH_OK]);
    assert.equal(lastHistory().kind, 'replace');
    assert.match(lastHistory().url, /^#search=/);
  });

  test('если ничего не найдено, показывается сообщение со своим звуком, ссылка всё равно обновляется', () => {
    const { trainer, played } = start();
    search(trainer, 'zzzzz');

    assert.equal(messageShown(), MESSAGES.NOT_FOUND);
    assert.deepEqual(played, [SOUND_EFFECTS.SEARCH_NO]);
    assert.match(lastHistory().url, /^#search=zzzzz/);
  });

  test('exitSearch возвращает текущую страницу и разблокирует переключатели', () => {
    const { trainer, state } = start({ page: 2 });
    search(trainer, 'ПРИВЕТ');
    trainer.exitSearch();

    assert.equal(state.mode, MODES.TRAIN);
    assert.deepEqual(answersShown(), ['To do list']);
    assert.equal(nodes.rus.disabled, false);
    assert.deepEqual(lastHistory(), { kind: 'push', state: { page: 2 }, url: '#2' });
  });

  test('exitSearch вне поиска ничего не делает', () => {
    const { trainer } = start();
    const rendered = renders.length;
    const calls = historyCalls.length;
    trainer.exitSearch();

    assert.equal(renders.length, rendered);
    assert.equal(historyCalls.length, calls);
  });
});

describe('настройки', () => {
  test('setLang меняет направление, переключатель, звук и перерисовывает страницу', () => {
    const { trainer, state, played } = start();
    trainer.setLang('eng');

    assert.equal(state.lang, 'eng');
    assert.equal(nodes.eng.checked, true);
    assert.deepEqual(answersShown(), ['Привет, мир', 'Как дела']);
    assert.deepEqual(played, [SOUND_EFFECTS.LANGUAGE]);
    assert.deepEqual(lastHistory(), { kind: 'replace', state: { page: 1 }, url: '#1' });
  });

  test('повторный выбор того же языка ничего не делает', () => {
    const { trainer, played } = start();
    const rendered = renders.length;
    trainer.setLang('rus');

    assert.equal(renders.length, rendered);
    assert.deepEqual(played, []);
  });

  test('setMix перерисовывает страницу со звуком, повтор того же значения — нет', () => {
    const { trainer, state, played } = start();
    const rendered = renders.length;
    trainer.setMix(true);

    assert.equal(state.mix, true);
    assert.equal(renders.length, rendered + 1);
    assert.deepEqual(answersShown().sort(), ['Hello world', 'How are you']);
    assert.deepEqual(played, [SOUND_EFFECTS.SHUFFLE]);

    trainer.setMix(true);
    assert.equal(renders.length, rendered + 1);
  });

  test('setFont меняет класс панели, состояние и хранилище; повтор — нет', () => {
    const { trainer, state, data, played } = start();
    trainer.setFont('lora');

    assert.equal(state.font, 'lora');
    assert.ok(nodes.panel.classList.contains('lora'));
    assert.equal(data.get(STORAGE_FIELDS.FONT), 'lora');
    assert.deepEqual(played, [SOUND_EFFECTS.FONT]);

    trainer.setFont('lora');
    assert.deepEqual(played, [SOUND_EFFECTS.FONT]);

    trainer.setFont('vollkorn');
    assert.ok(!nodes.panel.classList.contains('lora'), 'прежний шрифт снят с панели');
    assert.ok(nodes.panel.classList.contains('vollkorn'));
  });

  test('setSound сохраняет настройку; аудио «будится» только при включении', () => {
    const { trainer, state, data, unlocks } = start();
    trainer.setSound(false);

    assert.equal(state.sound, false);
    assert.equal(nodes.sound.checked, false);
    assert.equal(data.get(STORAGE_FIELDS.SOUND), false);
    assert.equal(unlocks.length, 0);

    trainer.setSound(true);
    assert.equal(state.sound, true);
    assert.equal(data.get(STORAGE_FIELDS.SOUND), true);
    assert.equal(unlocks.length, 1);

    trainer.setSound(true);
    assert.equal(unlocks.length, 1, 'повтор того же значения ничего не делает');
  });

  test('setCollapsedNavigation перерисовывает навигацию только при изменении', () => {
    const many = Array.from({ length: 30 }, (_, index) => [
      { rus: `Предложение ${index}`, eng: `Sentence ${index}` },
    ]);
    const { trainer, state } = start({ pages: many, page: 15 });
    const expanded = navigation.at(-1).length;

    trainer.setCollapsedNavigation(true);
    assert.equal(state.collapsedNavigation, true);
    assert.ok(navigation.at(-1).length < expanded, 'ссылок стало меньше');

    const drawn = navigation.length;
    trainer.setCollapsedNavigation(true);
    assert.equal(navigation.length, drawn);
  });

  test('revealAll играет звук и блокирует кнопку «показать все»', () => {
    const { trainer, played } = start();
    trainer.revealAll();

    assert.deepEqual(played, [SOUND_EFFECTS.SHOW_ALL]);
    assert.equal(nodes.show.disabled, true);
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