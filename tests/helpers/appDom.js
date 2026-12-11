import { beforeEach } from 'node:test';
import { STORAGE_KEY } from '../../src/config/constants.js';
import { createClassList } from './classList.js';
import { stub } from './domFakes.js';
import { useGlobals } from './globals.js';

/**
 * Окружение «приложение целиком» для тестов bootstrap и main: заглушки document, window,
 * location, history и localStorage, которые записывают всё, что с ними делает приложение.
 * Вызывается один раз на уровне файла; поля env обновляются перед каждым тестом:
 *
 *   env.nodes               элементы по id (main, panel, entriesCount…)
 *   env.renders             каждая отрисовка панели
 *   env.historyCalls        вызовы history.replaceState / pushState
 *   env.documentListeners   подписки на document: { type, handler, options }
 *   env.windowListeners     подписки на window
 *   env.panelListeners      типы событий, на которые подписана панель #panel
 *   env.mainListeners       типы событий, на которые подписан контейнер #main
 *   env.documentElement     корневой <html> (className — тема)
 *   env.saveSettings(obj)   положить настройки в localStorage «как раньше»
 *
 * @param {{ readyState?: 'loading' | 'interactive' | 'complete' }} [options]
 */
export function useAppDom({ readyState = 'loading' } = {}) {
  const globals = useGlobals();
  const env = {
    nodes: {},
    renders: [],
    historyCalls: [],
    documentListeners: [],
    windowListeners: [],
    panelListeners: [],
    mainListeners: [],
    documentElement: null,
    storageData: new Map(),
    saveSettings: (settings) => env.storageData.set(STORAGE_KEY, JSON.stringify(settings)),
    listenerTypes: (listeners) => listeners.map(({ type }) => type),
  };

  beforeEach(() => {
    Object.assign(env, {
      renders: [],
      historyCalls: [],
      documentListeners: [],
      windowListeners: [],
      panelListeners: [],
      mainListeners: [],
      storageData: new Map(),
      documentElement: { className: '', style: { setProperty() {} } },
    });
    env.nodes = {
      main: stub({ innerHTML: '', addEventListener: (type) => env.mainListeners.push(type) }),
      panel: stub({
        classList: createClassList(),
        replaceChildren: (...rows) => env.renders.push(rows),
        addEventListener: (type) => env.panelListeners.push(type),
      }),
      entriesCount: stub({ textContent: '' }),
      slider: stub({ checked: null }),
    };

    const record = (kind) => (state, _title, url) => {
      env.historyCalls.push({ kind, state, url });
      globalThis.location.hash = url;
    };
    globals.set({
      document: {
        readyState,
        getElementById: (id) => (env.nodes[id] ??= stub({ checked: false, disabled: false })),
        querySelector: () => stub(),
        querySelectorAll: () => [],
        createElement: () => stub(),
        createDocumentFragment: () => stub(),
        createTextNode: () => stub(),
        addEventListener: (type, handler, options) =>
          env.documentListeners.push({ type, handler, options }),
        body: stub({ classList: { toggle() {} }, style: {} }),
        documentElement: env.documentElement,
        head: stub(),
      },
      window: {
        innerWidth: 400,
        matchMedia: () => stub({ matches: false }),
        addEventListener: (type, handler, options) =>
          env.windowListeners.push({ type, handler, options }),
      },
      location: { hash: '' },
      history: { replaceState: record('replace'), pushState: record('push') },
      localStorage: {
        getItem: (key) => env.storageData.get(key) ?? null,
        setItem: (key, value) => env.storageData.set(key, value),
        removeItem: (key) => env.storageData.delete(key),
      },
      getComputedStyle: () => ({ backgroundColor: 'rgb(204, 255, 204)' }),
    });
  });

  return env;
}
