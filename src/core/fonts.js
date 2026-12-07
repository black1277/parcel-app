import { DEFAULT_USER_FONT, GOOGLE_FONTS_URL_PATTERN } from '../config/constants.js';

/** @typedef {{ name: string, url: string }} SavedFont */

const FALLBACK_FONT_FAMILY = 'sans-serif';

/**
 * @param {unknown} url
 * @returns {boolean} true, если это ссылка на css2-стили Google Fonts
 */
export function isValidGoogleFontUrl(url) {
  return typeof url === 'string' && GOOGLE_FONTS_URL_PATTERN.test(url);
}

/**
 * Имя шрифта из параметра `family` ссылки Google Fonts.
 * @param {string} fontUrl
 * @returns {string}
 */
export function extractFontName(fontUrl) {
  const family = new URL(fontUrl).searchParams.get('family');
  return family ? family.split(':')[0].replace(/\+/g, ' ') : FALLBACK_FONT_FAMILY;
}

/**
 * Список сохранённых шрифтов из того, что лежит в хранилище: мусор отбрасывается.
 * Всегда возвращает хотя бы один шрифт (Roboto по умолчанию).
 * @param {unknown} raw
 * @returns {SavedFont[]}
 */
export function sanitizeSavedFonts(raw) {
  const valid = Array.isArray(raw)
    ? raw.filter((item) => item && typeof item.name === 'string' && isValidGoogleFontUrl(item.url))
    : [];
  return valid.length > 0 ? valid : [{ ...DEFAULT_USER_FONT }];
}

/**
 * Добавляет шрифт в список; шрифт с такой же ссылкой второй раз не добавляется.
 * @param {SavedFont[]} fonts
 * @param {SavedFont} font
 * @returns {SavedFont[]}
 */
export function addSavedFont(fonts, font) {
  return fonts.some((saved) => saved.url === font.url) ? fonts : [...fonts, font];
}

/**
 * Ссылка шрифта, выбранного в списке: последняя использованная, если она есть в списке,
 * иначе первая в списке.
 * @param {SavedFont[]} fonts
 * @param {unknown} lastUrl
 * @returns {string}
 */
export function pickSelectedFontUrl(fonts, lastUrl) {
  const known = typeof lastUrl === 'string' && fonts.some((font) => font.url === lastUrl);
  return known ? lastUrl : fonts[0].url;
}
