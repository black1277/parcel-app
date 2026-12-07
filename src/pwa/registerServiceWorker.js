/** Адрес service worker относительно страницы; файл создаётся при сборке (scripts/build-service-worker.mjs). */
export const SERVICE_WORKER_URL = 'sw.js';

/**
 * Production-сборка? Parcel подставляет process.env.NODE_ENV прямо в код при сборке;
 * без сборщика (или в окружении без process) считаем, что это не production.
 */
function isProduction() {
  try {
    return process.env.NODE_ENV === 'production';
  } catch {
    return false;
  }
}

/**
 * Регистрирует service worker, который кэширует приложение для работы без сети.
 * В режиме разработки (`npm start`) он не нужен — кэш мешал бы видеть изменения,
 * а файла sw.js там всё равно нет.
 *
 * @param {object} [options]
 * @param {boolean} [options.enabled] по умолчанию — только в production-сборке
 * @param {{ serviceWorker?: ServiceWorkerContainer }} [options.nav] подменяется в тестах
 * @returns {Promise<ServiceWorkerRegistration | null>} null, если регистрация не выполнена
 */
export async function registerServiceWorker({
  enabled = isProduction(),
  nav = globalThis.navigator,
} = {}) {
  if (!enabled || !nav?.serviceWorker) return null;

  try {
    return await nav.serviceWorker.register(SERVICE_WORKER_URL);
  } catch (error) {
    console.error('Не удалось включить оффлайн-режим:', error);
    return null;
  }
}

/** Регистрация после полной загрузки страницы: она не должна конкурировать с первой отрисовкой. */
export function registerServiceWorkerOnLoad() {
  if (document.readyState === 'complete') {
    registerServiceWorker();
  } else {
    window.addEventListener('load', () => registerServiceWorker(), { once: true });
  }
}
