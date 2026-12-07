import { isEditor } from '../row/rowEditor.js';

/** В поля ответов вставляется только обычный текст — без форматирования. */
export function initPlainTextPaste() {
  document.body.addEventListener('paste', (event) => {
    if (!isEditor(event.target)) return;

    event.preventDefault();
    const text = (event.clipboardData || window.clipboardData).getData('text/plain');
    const selection = window.getSelection();
    if (!selection.rangeCount) return;

    const range = selection.getRangeAt(0);
    range.deleteContents();
    range.insertNode(document.createTextNode(text));
  });
}
