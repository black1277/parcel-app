import { STORAGE_FIELDS, THEMES, THEME_BACKGROUNDS } from '../../config/constants.js';
import { SOUND_EFFECTS } from '../../config/sounds.js';
import { readSetting } from '../../services/storage.js';
import { silentSound } from '../../services/soundService.js';
import { elements } from '../../ui/elements.js';
import { bindKeyboardActivation } from '../a11y/keyboardActivation.js';

/**
 * Переключатель светлой/тёмной темы. Тема запоминается между сеансами,
 * а при переключении выставляется фон, подходящий теме.
 * @param {{ get(key: string): unknown, set(key: string, value: unknown): void }} storage
 * @param {{ apply(color: { h: number, s: number, l: number }): void }} backgroundColor
 * @param {{ sound?: { play(effect: string): boolean } }} [deps]
 */
export function initTheme(storage, backgroundColor, { sound = silentSound } = {}) {
  const checkbox = elements.themeCheckbox;
  let current =
    readSetting(storage, STORAGE_FIELDS.THEME) === THEMES.DARK ? THEMES.DARK : THEMES.LIGHT;

  // чекбокс «включён» для светлой темы
  checkbox.checked = current === THEMES.LIGHT;
  if (current === THEMES.DARK) {
    document.documentElement.className = THEMES.DARK;
  }

  function applyTheme(theme) {
    current = theme;
    storage.set(STORAGE_FIELDS.THEME, theme);
    document.documentElement.className = theme;
    backgroundColor.apply(THEME_BACKGROUNDS[theme]);
    sound.play(theme === THEMES.DARK ? SOUND_EFFECTS.THEME_DARK : SOUND_EFFECTS.THEME_LIGHT);
  }

  checkbox.addEventListener('change', () => {
    applyTheme(current === THEMES.DARK ? THEMES.LIGHT : THEMES.DARK);
  });
  bindKeyboardActivation(elements.themeSwitch);
}
