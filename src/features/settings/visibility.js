import { STORAGE_FIELDS } from '../../config/constants.js';
import { readSetting } from '../../services/storage.js';
import { qsa } from '../../ui/dom.js';
import { elements } from '../../ui/elements.js';

/** Элементы, которые скрывает опция «Заголовок». */
const TITLE_SELECTOR = 'h3.center, a.repo, div.spoiler';

/**
 * Привязывает чекбокс к сохраняемой настройке.
 * @returns {boolean} начальное значение
 */
function bindPreference({ storage, checkbox, field, onChange }) {
  checkbox.checked = readSetting(storage, field);
  checkbox.addEventListener('input', (event) => {
    onChange?.(event.target.checked);
    storage.set(field, event.target.checked);
  });
  return checkbox.checked;
}

const setDisplay = (elementsToChange, visible, shown = 'block') => {
  elementsToChange.forEach((element) => {
    element.style.display = visible ? shown : 'none';
  });
};

/**
 * Опции панели настроек, управляющие видимостью блоков и эффектом смены страницы.
 * Начальную видимость блока поиска и выбора шрифта задаёт разметка (см. ui/shell.js).
 * @param {{ get(key: string): unknown, set(key: string, value: unknown): void }} storage
 * @returns {{ isFadeEnabled(): boolean }}
 */
export function initVisibilitySettings(storage) {
  bindPreference({ storage, checkbox: elements.fade, field: STORAGE_FIELDS.FADE });

  const titles = qsa(TITLE_SELECTOR);
  const titleShown = bindPreference({
    storage,
    checkbox: elements.showTitle,
    field: STORAGE_FIELDS.SHOW_TITLE,
    onChange: (checked) => setDisplay(titles, checked),
  });
  if (!titleShown) setDisplay(titles, false);

  bindPreference({
    storage,
    checkbox: elements.showSearch,
    field: STORAGE_FIELDS.SHOW_SEARCH,
    onChange: (checked) => setDisplay([elements.search.parentNode], checked, 'flex'),
  });

  bindPreference({
    storage,
    checkbox: elements.showFonts,
    field: STORAGE_FIELDS.SHOW_FONTS,
    onChange: (checked) => setDisplay([elements.fontToggles], checked, 'flex'),
  });

  return { isFadeEnabled: () => elements.fade.checked };
}
