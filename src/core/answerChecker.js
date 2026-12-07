import { normalizeApostrophes, normalizeInput } from './text.js';

/** Кэш скомпилированных шаблонов: шаблоны статичны, а проверка идёт на каждое нажатие клавиши. */
const patternCache = new Map();

/**
 * Строит регулярное выражение из шаблона вида `/выражение/gm`.
 * Берётся только текст между первыми двумя слэшами, флаги игнорируются.
 * Апострофы приводятся к тому же виду, что и ответ пользователя. Результат кэшируется.
 * @param {string} pattern
 * @returns {RegExp}
 */
function buildPatternRegExp(pattern) {
  const cached = patternCache.get(pattern);
  if (cached) return cached;

  const source = normalizeApostrophes(pattern.split('/')[1].trim().toLowerCase());
  const regExp = new RegExp(source);
  patternCache.set(pattern, regExp);
  return regExp;
}

/**
 * Проверяет ответ пользователя: по шаблону, если он есть, иначе — по точному совпадению.
 * @param {{ input: string, answer: string, pattern?: string | null }} params
 * @returns {boolean}
 */
export function isAnswerCorrect({ input, answer, pattern }) {
  const normalizedInput = normalizeInput(input);

  if (pattern) {
    return buildPatternRegExp(pattern).test(normalizedInput);
  }
  return normalizeInput(answer) === normalizedInput;
}

/**
 * Длина общего начала двух строк.
 * @param {string} first
 * @param {string} second
 * @returns {number}
 */
export function commonPrefixLength(first, second) {
  const limit = Math.min(first.length, second.length);
  let length = 0;
  while (length < limit && first[length] === second[length]) {
    length += 1;
  }
  return length;
}
