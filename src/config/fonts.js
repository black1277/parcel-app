/** Шрифты из блока выбора шрифта; имя совпадает с CSS-классом и id радиокнопки. */
export const BUILT_IN_FONTS = Object.freeze([
  'source',
  'lora',
  'philosopher',
  'literata',
  'vollkorn',
  'firacode',
]);

/** CSS-класс панели со своим шрифтом и переменная, в которой хранится его имя. */
export const USER_FONT_CLASS = 'userfont';
export const USER_FONT_CSS_VARIABLE = '--user-font';

export const FONT_SIZE = Object.freeze({
  MIN: 12,
  MAX: 30,
  STEP: 0.5,
  CSS_VARIABLE: '--max_size',
});

/**
 * Допускает типичные ссылки Google Fonts css2, в том числе с весами через @ и ; :
 * https://fonts.googleapis.com/css2?family=Roboto:wght@100;300;400;700&display=swap
 */
export const GOOGLE_FONTS_URL_PATTERN =
  /^https:\/\/fonts\.googleapis\.com\/css2\?family=[A-Za-z0-9+:&=\d,%@;\s._-]+$/;

/** Шрифт по умолчанию в выпадающем списке сохранённых (если в localStorage пусто). */
export const DEFAULT_USER_FONT = Object.freeze({
  name: 'Roboto',
  url: 'https://fonts.googleapis.com/css2?family=Roboto&display=swap',
});
