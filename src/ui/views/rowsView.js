import { ROW_EVENTS } from '../../config/constants.js';
import { splitByMatch } from '../../core/text.js';
import { elements } from '../elements.js';

/**
 * Строка тренажёра: предложение слева и поле для ответа справа.
 * Правильный ответ лежит в data-lang, шаблон — в data-pattern
 * (по нему CSS подсвечивает номер строк с несколькими вариантами ответа).
 * @param {import('../../core/rows.js').Row & { query?: string }} row
 * @returns {HTMLElement}
 */
function createRow({ prompt, answer, pattern, pageNumber, query }) {
  const article = document.createElement('article');
  article.className = 'el';
  article.dataset.lang = answer;
  if (pattern) {
    article.dataset.pattern = pattern;
  }

  const strong = document.createElement('span');
  appendHighlighted(strong, prompt, query);
  const promptElement = document.createElement('span');
  promptElement.append(strong);
  if (pageNumber !== undefined) {
    const pageMark = document.createElement('small');
    pageMark.textContent = `[${pageNumber}]`;
    promptElement.append(' ', pageMark);
  }

  const editor = document.createElement('span');
  editor.className = 'editor';
  editor.contentEditable = 'true';
  editor.spellcheck = false;

  const wrapper = document.createElement('div');
  wrapper.className = 'editor-wrap';
  wrapper.append(editor);

  article.append(promptElement, wrapper);
  return article;
}

/**
 * Заменяет строки панели и сообщает об этом событием RENDERED: на него реагируют
 * модули, которым нужно дополнить новые строки (например, кнопки для сенсорных экранов).
 * @param {import('../../core/rows.js').Row[]} rows
 * @param {string} [query] запрос поиска: совпадения в предложениях подсвечиваются
 */
export function renderRows(rows, query = '') {
  const { panel } = elements;
  panel.replaceChildren(...rows.map((row) => createRow({ ...row, query })));
  panel.dispatchEvent(new CustomEvent(ROW_EVENTS.RENDERED));
}

/** Вставляет текст, оборачивая совпадения с запросом в <mark>. */
function appendHighlighted(element, text, query) {
  for (const part of splitByMatch(text, query)) {
    if (part.match) {
      const mark = document.createElement('mark');
      mark.textContent = part.text;
      element.append(mark);
    } else {
      element.append(part.text);
    }
  }
}

/**
 * Заменяет содержимое панели коротким сообщением.
 * @param {string} text
 * @param {'span' | 'div'} [tag]
 */
export function renderMessage(text, tag = 'span') {
  const message = document.createElement(tag);
  message.textContent = text;
  elements.panel.replaceChildren(message);
}
