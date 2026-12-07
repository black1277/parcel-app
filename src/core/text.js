/** Единый вид апострофа, к которому приводятся все остальные (и в ответах, и в шаблонах). */
const CANONICAL_APOSTROPHE = '`';

/** Все виды апострофов: ’ (U+2019), ʼ (U+02BC), ' (U+0027), ´ (U+00B4). */
const APOSTROPHES = /[\u2019\u02BC\u0027\u00B4]/g;

/**
 * Заменяет все виды апострофов на CANONICAL_APOSTROPHE.
 * @param {string} text
 * @returns {string}
 */
export function normalizeApostrophes(text) {
  return text.replace(APOSTROPHES, CANONICAL_APOSTROPHE);
}

/**
 * Приводит ответ пользователя к виду, пригодному для сравнения:
 * без крайних пробелов, в нижнем регистре, с одинарными пробелами между словами
 * и единым видом апострофа.
 * @param {string} text
 * @returns {string}
 */
export function normalizeInput(text) {
  return normalizeApostrophes(text.trim().toLowerCase()).replace(/\s+/g, ' ');
}

/**
 * Разбивает текст на фрагменты: обычные и совпавшие с запросом (без учёта регистра).
 * @param {string} text
 * @param {string} query
 * @returns {Array<{ text: string, match: boolean }>}
 */
export function splitByMatch(text, query) {
  if (!query) return [{ text, match: false }];

  const lower = text.toLowerCase();
  const needle = query.toLowerCase();
  const parts = [];
  let position = 0;
  let index = lower.indexOf(needle);

  while (index !== -1) {
    if (index > position) parts.push({ text: text.slice(position, index), match: false });
    parts.push({ text: text.slice(index, index + needle.length), match: true });
    position = index + needle.length;
    index = lower.indexOf(needle, position);
  }
  if (position < text.length) parts.push({ text: text.slice(position), match: false });
  return parts;
}
