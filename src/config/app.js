/** Направления перевода: значение совпадает с атрибутом value переключателя и ключом данных. */
export const LANGS = Object.freeze({ RUS: 'rus', ENG: 'eng' });

/** Режимы тренажёра: обычные страницы или результаты поиска. */
export const MODES = Object.freeze({ TRAIN: 'train', SEARCH: 'search' });

export const THEMES = Object.freeze({ LIGHT: 'theme-light', DARK: 'theme-dark' });

/** Цвет фона (HSL), который выставляется при переключении темы. */
export const THEME_BACKGROUNDS = Object.freeze({
  [THEMES.DARK]: Object.freeze({ h: 200, s: 40, l: 12 }),
  [THEMES.LIGHT]: Object.freeze({ h: 128, s: 100, l: 90 }),
});
