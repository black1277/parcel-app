import { byId, qs } from './dom.js';

/** Элементы, которые ищутся по id: имя в коде → id в разметке. */
const BY_ID = Object.freeze({
  // каркас страницы
  main: 'main',
  progress: 'progress',
  spoilerTitle: 'spoiler-title',
  entriesCount: 'entriesCount',

  // тренажёр (создаётся при отрисовке каркаса)
  panel: 'panel',
  navigation: 'links',
  langToggles: 'langToggles',
  rus: 'rus',
  eng: 'eng',
  mix: 'mix',
  show: 'show',
  search: 'search',
  fontToggles: 'fontToggles',

  // панель настроек
  showTitle: 'showTitle',
  showSearch: 'showSearch',
  showLinks: 'showLinks',
  showFonts: 'showFonts',
  fade: 'fade',
  sound: 'sound',
  sidePanelCheckbox: 'side-checkbox',
  increaseFont: 'increaseFont',
  decreaseFont: 'decreaseFont',
  fontSizeValue: 'fsize',
  hue: 'hue',
  saturation: 'saturation',
  lightness: 'lightness',
  hueValue: 'hueVal',
  saturationValue: 'saturationVal',
  lightnessValue: 'lightnessVal',
  fontUrlInput: 'fontUrlInput',
  applyFontUrl: 'applyFontUrl',
  fontUpload: 'fontUpload',
  savedFontsSelect: 'savedFonts',
  themeCheckbox: 'slider',
  themeSwitch: 'switch',
});

/** Элементы без id: имя в коде → CSS-селектор. */
const BY_SELECTOR = Object.freeze({
  searchButton: 'button.go',
  settingsLabel: '.side-button-1-wr .icon-button',
  resetButton: 'button[title="Delete"]',
});

/**
 * Единый реестр элементов страницы. Свойства вычисляются при обращении (геттеры):
 * часть элементов создаётся уже после загрузки страницы.
 * Типы не уточняются: набор свойств зависит от конкретного элемента (input, button, section…).
 * @type {Readonly<Record<keyof typeof BY_ID | keyof typeof BY_SELECTOR, any>>}
 */
export const elements = Object.freeze(
  Object.defineProperties(
    {},
    {
      ...Object.fromEntries(
        Object.entries(BY_ID).map(([name, id]) => [
          name,
          { get: () => byId(id), enumerable: true },
        ]),
      ),
      ...Object.fromEntries(
        Object.entries(BY_SELECTOR).map(([name, selector]) => [
          name,
          { get: () => qs(selector), enumerable: true },
        ]),
      ),
    },
  ),
);
