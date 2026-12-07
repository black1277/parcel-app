/**
 * Единая точка входа для констант: сами значения лежат в файлах по областям
 * (app, storage, fonts, speech, swipe, ui) — так проще найти нужное и не перегружать один файл.
 */
export * from './app.js';
export * from './fonts.js';
export * from './speech.js';
export * from './storage.js';
export * from './swipe.js';
export * from './ui.js';
