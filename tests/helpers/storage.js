/**
 * Хранилище настроек в памяти (интерфейс как у userStorage).
 * writes — журнал записей [[ключ, значение], …], data — текущее содержимое.
 */
export function createMemoryStorage(initial = {}) {
  const data = new Map(Object.entries(initial));
  const writes = [];
  return {
    get: (key) => data.get(key),
    set(key, value) {
      writes.push([key, value]);
      data.set(key, value);
    },
    data,
    writes,
  };
}

/** Хранилище только для чтения: когда тесту нужны одни значения. */
export const storageWith = (data = {}) => ({ get: (key) => data[key] });
