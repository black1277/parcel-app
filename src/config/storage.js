import { THEMES } from './app.js';
import { BUILT_IN_FONTS } from './fonts.js';

/**
 * Ключ в localStorage, под которым все пользовательские настройки
 * хранятся одним JSON-объектом.
 */
export const STORAGE_KEY = 'userData';

/**
 * Поля внутри объекта настроек.
 * Значения менять нельзя: под ними уже сохранены данные у текущих пользователей.
 */
export const STORAGE_FIELDS = Object.freeze({
  THEME: 'theme',
  BACKGROUND_COLOR: 'bgColor',
  FADE: 'fade',
  SHOW_TITLE: 'showTitle',
  SHOW_SEARCH: 'showSearch',
  SHOW_FONTS: 'showFonts',
  FONT: 'font',
  COLLAPSED_NAVIGATION: 'links',
  PAGE: 'page',
  FONT_URL: 'urlFonts',
  /** Массив сохранённых пользовательских шрифтов: [{ name, url }, ...] */
  USER_FONTS: 'userFonts',
  /** Опция «Звук»: true — звуковые эффекты включены (по умолчанию). */
  SOUND: 'sound',
});

/**
 * Значения настроек, пока пользователь их не менял. Единственное место, где они записаны.
 * Поля без значения по умолчанию (цвет фона, ссылка на шрифт, список шрифтов) вычисляются
 * на месте: они зависят от страницы.
 */
export const STORAGE_DEFAULTS = Object.freeze({
  [STORAGE_FIELDS.THEME]: THEMES.LIGHT,
  [STORAGE_FIELDS.FADE]: true,
  [STORAGE_FIELDS.SHOW_TITLE]: true,
  [STORAGE_FIELDS.SHOW_SEARCH]: true,
  [STORAGE_FIELDS.SHOW_FONTS]: true,
  [STORAGE_FIELDS.FONT]: BUILT_IN_FONTS[0],
  [STORAGE_FIELDS.COLLAPSED_NAVIGATION]: false,
  [STORAGE_FIELDS.PAGE]: 1,
  [STORAGE_FIELDS.SOUND]: true,
});
