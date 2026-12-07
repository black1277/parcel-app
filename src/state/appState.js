import { LANGS, MODES, STORAGE_FIELDS } from '../config/constants.js';
import { readSetting } from '../services/storage.js';

/**
 * Состояние тренажёра, которое не живёт в DOM.
 * @param {{ get(key: string): unknown }} storage
 */
export function createAppState(storage) {
  return {
    /** MODES.TRAIN — тренажёр, MODES.SEARCH — показаны результаты поиска. */
    mode: MODES.TRAIN,
    lang: LANGS.RUS,
    font: readSetting(storage, STORAGE_FIELDS.FONT),
    mix: false,
    /** Включены ли звуковые эффекты (опция «Звук»). */
    sound: readSetting(storage, STORAGE_FIELDS.SOUND),
    collapsedNavigation: readSetting(storage, STORAGE_FIELDS.COLLAPSED_NAVIGATION),
    currentPage: 1,
  };
}
