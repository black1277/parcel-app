import { afterEach, beforeEach } from 'node:test';

/**
 * Подмена глобальных объектов (document, window, location, history…) в тестах.
 * Вызывается один раз на уровне файла: перед каждым тестом журнал подмен пуст,
 * после каждого — всё возвращается как было (в том числе удаляется то, чего раньше не было).
 *
 *   const globals = useGlobals();
 *   beforeEach(() => globals.set({ document: fakeDocument }));
 *
 * @returns {{ set(values: Record<string, unknown>): void }}
 */
export function useGlobals() {
  let saved = new Map();

  beforeEach(() => {
    saved = new Map();
  });

  afterEach(() => {
    for (const [name, { existed, value }] of saved) {
      if (existed) globalThis[name] = value;
      else delete globalThis[name];
    }
  });

  return {
    set(values) {
      for (const [name, value] of Object.entries(values)) {
        if (!saved.has(name)) {
          saved.set(name, { existed: name in globalThis, value: globalThis[name] });
        }
        globalThis[name] = value;
      }
    },
  };
}
