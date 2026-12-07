import { LANGS } from '../../config/constants.js';
import { elements } from '../elements.js';

/**
 * Включает флажок rus/eng по состоянию: установка checked событие change не вызывает.
 * @param {string} lang одно из значений LANGS
 */
export function showLang(lang) {
  (lang === LANGS.ENG ? elements.eng : elements.rus).checked = true;
}

/**
 * Включает флажок «Звук» по состоянию: установка checked событие change не вызывает.
 * @param {boolean} enabled
 */
export function showSoundEnabled(enabled) {
  elements.sound.checked = enabled;
}

/** Затемняет страницу на время смены строк (эффект исчезновения). */
export function setFading(fading) {
  document.body.classList.toggle('hide', fading);
}
