import { SOUND_EFFECTS } from '../../config/sounds.js';
import { commonPrefixLength } from '../../core/answerChecker.js';
import { normalizeInput } from '../../core/text.js';
import { isHinted, revealAnswer, validateRow } from './answerRow.js';
import { getEditor, isDone, isEditor } from './rowEditor.js';

/** Делает первую букву каждого предложения заглавной (для подсветки в help). */
function capitalizeSentences(text) {
  return text.replace(
    /(^\s*|[.!?]\s*)(\p{L})/gu,
    (_, prefix, letter) => prefix + letter.toUpperCase(),
  );
}

/** Подчёркивает начало ответа пользователя, которое совпадает с правильным ответом. */
function highlightMatchingPrefix(editor, answer, input) {
  const matchedLength = commonPrefixLength(answer, input);

  const matched = document.createElement('u');
  matched.contentEditable = 'false';
  matched.textContent = capitalizeSentences(input.slice(0, matchedLength));

  editor.replaceChildren(matched, input.slice(matchedLength));
}

/**
 * Навешивает на панель обработчики строк (делегирование событий — строки перерисовываются).
 * @param {HTMLElement} panel
 * @param {object} [options]
 * @param {(effect: string) => void} [options.onSound] вызывается со звуковым эффектом, который
 *   нужно проиграть: правильный ответ, набранный самостоятельно (поле позеленело при вводе),
 *   двойной клик по предложению или кнопка help
 */
export function bindRowInteractions(panel, { onSound } = {}) {
  // двойной клик по предложению → показать правильный ответ
  panel.addEventListener('dblclick', (event) => {
    const prompt = event.target.closest('.el > span:first-child');
    if (prompt && panel.contains(prompt)) {
      revealAnswer(prompt.parentElement);
      onSound?.(SOUND_EFFECTS.DOUBLE_CLICK);
    }
  });

  // событие input возникает только при вводе пользователя: подсказки меняют текст программно
  panel.addEventListener('input', (event) => {
    if (!isEditor(event.target)) return;

    const editor = event.target;
    const row = editor.closest('.el');
    const wasCorrect = isDone(editor);

    validateRow(row);

    if (!wasCorrect && isDone(editor) && !isHinted(row)) {
      onSound?.(SOUND_EFFECTS.CORRECT);
    }
  });

  // проверка при уходе фокуса (например, после вставки текста)
  panel.addEventListener('focusout', (event) => {
    if (isEditor(event.target)) validateRow(event.target.closest('.el'));
  });

  // уводим фокус из поля, чтобы подсветка совпавшей части не конфликтовала с курсором
  panel.addEventListener('mouseover', (event) => {
    if (!event.target.matches('.help-btn')) return;
    getEditor(event.target.closest('.el'))?.blur();
  });

  // клик по help → подсветить совпадающий префикс
  panel.addEventListener('click', (event) => {
    const button = event.target.closest('.help-btn');
    if (!button || !panel.contains(button)) return;

    event.stopPropagation();

    const row = button.closest('.el');
    const editor = getEditor(row);
    if (!editor) return;

    const answer = row.dataset.lang.trim().toLowerCase();
    highlightMatchingPrefix(editor, answer, normalizeInput(editor.innerText));
    onSound?.(SOUND_EFFECTS.HELP);
  });
}
