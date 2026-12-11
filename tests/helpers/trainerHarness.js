import { beforeEach } from 'node:test';
import { STORAGE_FIELDS } from '../../src/config/constants.js';
import { createTrainer } from '../../src/features/trainer/trainer.js';
import { createAppState } from '../../src/state/appState.js';
import { createClassList } from './classList.js';
import { stub } from './domFakes.js';
import { useGlobals } from './globals.js';
import { createMemoryStorage } from './storage.js';

/**
 * Стенд для тестов контроллера тренажёра: настоящие createTrainer, createAppState и views,
 * а DOM, location и history — заглушки, которые записывают всё, что в них отрисовали.
 *
 * Вызывается один раз на уровне файла и возвращает объект `dom`, поля которого
 * перед каждым тестом обнуляются:
 *   dom.nodes        — элементы по id (dom.nodes.search.value, dom.nodes.eng.checked…)
 *   dom.renders      — каждая отрисовка панели: массив созданных узлов
 *   dom.navigation   — каждая отрисовка ссылок на страницы
 *   dom.progress     — что показано в плашке прогресса
 *   dom.fading       — как менялся класс hide у body
 *   dom.historyCalls — вызовы history.replaceState / pushState
 * и методы-сокращения answersShown(), messageShown(), lastHistory().
 *
 */
export function useTrainerDom() {
  const globals = useGlobals();

  const dom = {
    nodes: {},
    renders: [],
    navigation: [],
    progress: [],
    fading: [],
    historyCalls: [],
    /** Правильные ответы строк последней отрисовки панели. */
    answersShown: () => dom.renders.at(-1).map((row) => row.lang),
    /** Текст сообщения, показанного вместо строк. */
    messageShown: () => dom.renders.at(-1)[0].textContent,
    lastHistory: () => dom.historyCalls.at(-1),
    pushCount: () => dom.historyCalls.filter((call) => call.kind === 'push').length,
  };

  beforeEach(() => {
    dom.renders = [];
    dom.navigation = [];
    dom.progress = [];
    dom.fading = [];
    dom.historyCalls = [];
    dom.nodes = {
      panel: stub({
        classList: createClassList(),
        replaceChildren: (...rows) => dom.renders.push(rows),
      }),
      links: stub({ replaceChildren: (...links) => dom.navigation.push(links) }),
      progress: stub({ replaceChildren: (...content) => dom.progress.push(content) }),
      search: stub({ value: '' }),
    };

    const record = (kind) => (state, _title, url) => {
      dom.historyCalls.push({ kind, state, url });
      globalThis.location.hash = url;
    };
    globals.set({
      document: {
        getElementById: (id) => (dom.nodes[id] ??= stub({ checked: false, disabled: false })),
        querySelector: () => stub(),
        querySelectorAll: () => [],
        createElement: () => stub(),
        createDocumentFragment: () => stub(),
        createTextNode: () => stub(),
        body: stub({ classList: { toggle: (name, on) => dom.fading.push([name, on]) } }),
      },
      location: { hash: '' },
      history: { replaceState: record('replace'), pushState: record('push') },
    });
  });

  return dom;
}

/**
 * Создаёт тренажёр и вызывает init() — «приложение после запуска».
 *
 * @param {object} [options]
 * @param {Array<Array<object>>} options.pages страницы с предложениями
 * @param {number | string} [options.page] страница, сохранённая в настройках
 * @param {string} [options.hash] адрес (location.hash) на момент запуска
 * @param {boolean} [options.fade] включён ли эффект исчезновения
 * @param {object} [options.picker] выбор случайной страницы
 * @param {object} [options.stored] прочие сохранённые настройки
 */
export function startTrainer({
  pages,
  page,
  hash = '',
  fade = false,
  picker = {},
  stored = {},
} = {}) {
  const storage = createMemoryStorage({
    ...stored,
    ...(page === undefined ? {} : { [STORAGE_FIELDS.PAGE]: page }),
  });
  const state = createAppState(storage);
  globalThis.location.hash = hash; // повторный запуск в одном тесте начинает с чистого адреса

  const played = [];
  const unlocks = [];
  const sound = { play: (effect) => played.push(effect), unlock: () => unlocks.push(true) };

  const trainer = createTrainer({ pages, state, storage, picker, isFadeEnabled: () => fade, sound });
  trainer.init();
  return { trainer, state, storage, data: storage.data, played, unlocks };
}
