/** Поле ответа в строке тренажёра. */
const EDITOR_SELECTOR = 'span[contenteditable="true"]';

/**
 * Поле ответа строки.
 * @param {HTMLElement} row
 * @returns {HTMLElement | null}
 */
export const getEditor = (row) => row.querySelector(EDITOR_SELECTOR);

/**
 * Сам ли это элемент поле ответа (для событий input и focusout, которые приходят от самого поля).
 * @param {EventTarget | null} target
 * @returns {boolean}
 */
export const isEditor = (target) => Boolean(target?.matches?.(EDITOR_SELECTOR));

/**
 * Поле ответа, внутри которого находится элемент события (или он сам).
 * @param {EventTarget | null} target
 * @returns {HTMLElement | null}
 */
export const closestEditor = (target) => target?.closest?.(EDITOR_SELECTOR) ?? null;

/** Правильно ли заполнено поле (зелёное). */
export const isDone = (editor) => editor.classList.contains('done');
