import { BUILT_IN_FONTS, STORAGE_FIELDS, USER_FONT_CLASS } from '../../config/constants.js';
import { elements } from '../../ui/elements.js';

/**
 * Включает шрифт на панели тренажёра: класс панели, состояние (state.font) и localStorage
 * меняются вместе. Единственное место, где это делается, — и для встроенных шрифтов,
 * и для шрифта пользователя: иначе состояние расходится с панелью, и повторный клик по
 * встроенному шрифту после своего ничего не делает.
 * @param {string} font имя из BUILT_IN_FONTS или USER_FONT_CLASS
 * @param {{
 *   state: { font: string },
 *   storage: { set(key: string, value: unknown): void }
 * }} context
 */
export function applyPanelFont(font, { state, storage }) {
  const { panel } = elements;
  panel.classList.remove(...BUILT_IN_FONTS, USER_FONT_CLASS);
  panel.classList.add(font);
  state.font = font;
  storage.set(STORAGE_FIELDS.FONT, font);
}
