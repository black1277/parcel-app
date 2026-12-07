export const MIN_SEARCH_LENGTH = 3;

/** Префикс хеша режима поиска — ссылку с запросом можно отправить другу. */
export const SEARCH_HASH_PREFIX = '#search=';

/** Пауза перед перерисовкой строк при включённом эффекте исчезновения. */
export const FADE_DELAY_MS = 145;

/** Сколько страниц у краёв показывает свёрнутая навигация. */
export const VISIBLE_PAGES = 4;

export const MESSAGES = Object.freeze({
  SEARCH_TOO_SHORT: 'Нужно минимум 3 символа для поиска!',
  NOT_FOUND: 'Ничего не найдено!',
  NO_PAGE: 'Нет страницы или данных',
  ALL_PAGES_SHOWN: 'Все страницы показаны!',
});

/** Через сколько миллисекунд после окончания круга случайных страниц можно начать следующий. */
export const RANDOM_CYCLE_PAUSE_MS = 5000;

/** Сенсорные устройства без мыши: на них вместо Ctrl + клик показываются кнопки действий у поля. */
export const TOUCH_MEDIA_QUERY = '(hover: none) and (pointer: coarse)';

/** События строки тренажёра (всплывают до панели). */
export const ROW_EVENTS = Object.freeze({
  /** ответ в строке проверен: изменился текст или цвет поля */
  VALIDATED: 'row:validated',
  /** панель получила новый набор строк */
  RENDERED: 'rows:rendered',
});
