import { ROW_EVENTS } from '../../config/constants.js';
import { isAnswerCorrect } from '../../core/answerChecker.js';
import { qsa } from '../../ui/dom.js';
import { elements } from '../../ui/elements.js';
import { setShowButtonDisabled } from '../../ui/views/controlsView.js';
import { getEditor } from './rowEditor.js';

/**
 * Строки, в которых пользователь пользовался подсказкой (двойной клик, «показать все ответы»,
 * «+ слово»). Правильный ответ в такой строке не считается самостоятельным.
 * Строки перерисовываются при смене страницы, поэтому пометка живёт ровно столько же.
 */
const hintedRows = new WeakSet();

/** @param {HTMLElement} row */
export const markHinted = (row) => hintedRows.add(row);

/** @param {HTMLElement} row */
export const isHinted = (row) => hintedRows.has(row);

/**
 * Показывает в поле ответа правильный вариант.
 * Прежний текст поля остаётся во всплывающей подсказке — чтобы сравнить со своим ответом.
 * @param {HTMLElement} row
 */
export function revealAnswer(row) {
  markHinted(row);
  const editor = getEditor(row);
  editor.title = editor.innerText;
  editor.innerText = row.dataset.lang;
  validateRow(row);
}

/** Подставляет правильные ответы во все строки. */
export function revealAllAnswers() {
  setShowButtonDisabled(true);
  qsa('.el', elements.panel).forEach(revealAnswer);
}

/**
 * Проверяет ответ в строке: зелёный фон — верно, жёлтый — неверно.
 * Для неверного ответа появляется кнопка «help».
 * @param {HTMLElement} row
 */
export function validateRow(row) {
  applyValidation(row);
  row.dispatchEvent(new CustomEvent(ROW_EVENTS.VALIDATED, { bubbles: true }));
}

function applyValidation(row) {
  const editor = getEditor(row);
  const helpButton = row.querySelector('.help-btn');

  if (!editor.innerText.trim()) {
    editor.classList.remove('err', 'done');
    helpButton?.remove();
    return;
  }

  const isCorrect = isAnswerCorrect({
    input: editor.innerText,
    answer: row.dataset.lang,
    pattern: row.dataset.pattern,
  });

  editor.classList.toggle('done', isCorrect);
  editor.classList.toggle('err', !isCorrect);
  // класс editor должен оставаться всегда
  editor.classList.add('editor');

  if (isCorrect) {
    helpButton?.remove();
  } else if (!helpButton) {
    row.querySelector('.editor-wrap')?.append(createHelpButton());
  }
}

/** Кнопка без собственных слушателей: клики ловит панель (см. rowInteractions.js). */
function createHelpButton() {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = 'help';
  button.classList.add('help-btn');
  return button;
}
