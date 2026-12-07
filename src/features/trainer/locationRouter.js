import { SEARCH_HASH_PREFIX } from '../../config/constants.js';
import { parseLocationHash } from '../../core/locationHash.js';

/**
 * Всё, что тренажёр делает с адресной строкой и историей браузера.
 * Адрес — единственное место, где «живёт» ссылка на страницу или поиск:
 *   #5                    — страница 5;
 *   #search=list&lang=eng — результаты поиска (запрос + направление перевода).
 * location и history читаются в момент вызова, а не при загрузке модуля.
 */

/** @returns {ReturnType<typeof parseLocationHash>} что сейчас записано в адресе */
export const readLocation = () => parseLocationHash(globalThis.location.hash);

/** Ссылка на результаты поиска: запрос + направление перевода. */
const buildSearchHash = (query, lang) =>
  `${SEARCH_HASH_PREFIX}${encodeURIComponent(query.trim())}&lang=${lang}`;

/** Подменяет текущую запись истории адресом страницы (новой записи нет). */
export function replacePage(page) {
  globalThis.history.replaceState({ page }, '', `#${page}`);
}

/** Добавляет в историю запись со страницей — кнопка «назад» вернёт на предыдущую. */
export function pushPage(page) {
  globalThis.history.pushState({ page }, '', `#${page}`);
}

/** Подменяет текущую запись истории ссылкой на результаты поиска. */
export function replaceSearch(query, lang) {
  globalThis.history.replaceState({ search: query }, '', buildSearchHash(query, lang));
}
