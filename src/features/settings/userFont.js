import { STORAGE_FIELDS, USER_FONT_CLASS } from '../../config/constants.js';
import { SOUND_EFFECTS } from '../../config/sounds.js';
import {
  addSavedFont,
  extractFontName,
  isValidGoogleFontUrl,
  pickSelectedFontUrl,
  sanitizeSavedFonts,
} from '../../core/fonts.js';
import {
  loadGoogleFont,
  registerLocalFont,
  setUserFontFamily,
} from '../../services/fontService.js';
import { silentSound } from '../../services/soundService.js';
import { qsa } from '../../ui/dom.js';
import { elements } from '../../ui/elements.js';
import { applyPanelFont } from '../trainer/panelFont.js';

/** @typedef {import('../../core/fonts.js').SavedFont} SavedFont */

/**
 * Включает на панели шрифт пользователя вместо одного из встроенных.
 * @param {string} fontName
 * @param {Parameters<typeof applyPanelFont>[1]} context
 */
function applyUserFont(fontName, context) {
  setUserFontFamily(fontName);
  applyPanelFont(USER_FONT_CLASS, context);

  // снимаются ВСЕ радиокнопки встроенных шрифтов
  qsa('input[name="fonts"]').forEach((radio) => {
    radio.checked = false;
  });
}

/** Подключает стили Google Fonts и включает шрифт на панели. */
function applyGoogleFont(fontUrl, fontName, context) {
  loadGoogleFont(fontUrl);
  applyUserFont(fontName ?? extractFontName(fontUrl), context);
}

/**
 * Заполняет <select> списком шрифтов и выделяет текущий.
 * @param {HTMLSelectElement} select
 * @param {SavedFont[]} fonts
 * @param {string} selectedUrl
 */
function populateSelect(select, fonts, selectedUrl) {
  select.innerHTML = '';
  for (const font of fonts) {
    const option = document.createElement('option');
    option.value = font.url;
    option.textContent = font.name;
    option.selected = font.url === selectedUrl;
    select.appendChild(option);
  }
  // если ничего не выбрано — первый пункт
  if (select.selectedIndex < 0 && select.options.length > 0) {
    select.selectedIndex = 0;
  }
}

/**
 * Свой шрифт: по ссылке на Google Fonts или файлом с компьютера.
 * Список валидных загруженных шрифтов хранится в localStorage и доступен в выпадающем списке.
 * @param {{ get(key: string): unknown, set(key: string, value: unknown): void }} storage
 * @param {{ font: string }} state состояние тренажёра: при смене шрифта в нём меняется font
 * @param {{ sound?: { play(effect: string): boolean } }} [deps] звук смены шрифта
 */
export function initUserFont(storage, state, { sound = silentSound } = {}) {
  const { fontUrlInput, applyFontUrl, fontUpload, savedFontsSelect } = elements;
  const context = { state, storage };

  let savedFonts = sanitizeSavedFonts(storage.get(STORAGE_FIELDS.USER_FONTS));

  // последняя выбранная ссылка: показывается в поле ввода и выделена в выпадающем списке
  const lastUrl = storage.get(STORAGE_FIELDS.FONT_URL);
  const initialUrl = pickSelectedFontUrl(savedFonts, lastUrl);

  fontUrlInput.value = typeof lastUrl === 'string' && lastUrl ? lastUrl : initialUrl;
  populateSelect(savedFontsSelect, savedFonts, initialUrl);

  // свой шрифт включается при запуске, только если именно он был выбран в прошлый раз;
  // выбранный встроенный шрифт (lora, literata…) остаётся как есть
  if (storage.get(STORAGE_FIELDS.FONT) === USER_FONT_CLASS) {
    applyGoogleFont(initialUrl, undefined, context);
  }

  // выбор из выпадающего списка
  savedFontsSelect.addEventListener('change', () => {
    const entry = savedFonts.find((font) => font.url === savedFontsSelect.value);
    if (!entry) return;

    fontUrlInput.value = entry.url;
    storage.set(STORAGE_FIELDS.FONT_URL, entry.url);
    applyGoogleFont(entry.url, entry.name, context);
    sound.play(SOUND_EFFECTS.FONT);
  });

  // кнопка «Применить шрифт»
  applyFontUrl.addEventListener('click', () => {
    const fontUrl = fontUrlInput.value.trim();
    if (!isValidGoogleFontUrl(fontUrl)) return;

    const name = extractFontName(fontUrl);
    savedFonts = addSavedFont(savedFonts, { name, url: fontUrl });
    storage.set(STORAGE_FIELDS.USER_FONTS, savedFonts);
    populateSelect(savedFontsSelect, savedFonts, fontUrl);

    storage.set(STORAGE_FIELDS.FONT_URL, fontUrl);
    applyGoogleFont(fontUrl, name, context);
    sound.play(SOUND_EFFECTS.FONT);
  });

  // загрузка файла с компьютера (на сеанс, в сохранённый список не попадает)
  fontUpload.addEventListener('change', (event) => {
    const [file] = event.target.files;
    if (!file) return;

    const fileName = event.target.closest('.input-file')?.querySelector('.input-file-text');
    if (fileName) {
      fileName.textContent = file.name;
    }

    const fontName = file.name.split('.')[0];
    applyUserFont(fontName, context);
    registerLocalFont(file, fontName);
    sound.play(SOUND_EFFECTS.FONT);
  });
}
