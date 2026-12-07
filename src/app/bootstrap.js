import { RANDOM_CYCLE_PAUSE_MS } from '../config/constants.js';
import { RandomPagePicker } from '../core/randomPagePicker.js';
import { countEntries } from '../core/rows.js';
import pages from '../data/index.js';
import { bindKeyboardActivation } from '../features/a11y/keyboardActivation.js';
import { initPlainTextPaste } from '../features/clipboard/plainTextPaste.js';
import { bindHistoryNavigation } from '../features/navigation/historyNavigation.js';
import { bindHotkeys } from '../features/navigation/hotkeys.js';
import { bindSwipeNavigation } from '../features/navigation/swipeNavigation.js';
import { initAddWordHint } from '../features/row/addWordHint.js';
import { createAnswerSpeaker, initSpeakAnswer } from '../features/row/speakAnswer.js';
import { initTouchActions } from '../features/row/touchActions.js';
import { initBackgroundColor } from '../features/settings/backgroundColor.js';
import { initFontSize } from '../features/settings/fontSize.js';
import { initNavigationMode } from '../features/settings/navigationMode.js';
import { initResetSettings } from '../features/settings/reset.js';
import { initSpoiler } from '../features/settings/spoiler.js';
import { initTheme } from '../features/settings/theme.js';
import { initUserFont } from '../features/settings/userFont.js';
import { initVisibilitySettings } from '../features/settings/visibility.js';
import { initSound } from '../features/sound/initSound.js';
import { initPanelSound } from '../features/sound/panelSound.js';
import { bindTrainerControls } from '../features/trainer/controls.js';
import { createTrainer } from '../features/trainer/trainer.js';
import { registerServiceWorkerOnLoad } from '../pwa/registerServiceWorker.js';
import { userStorage } from '../services/storage.js';
import { createAppState } from '../state/appState.js';
import { elements } from '../ui/elements.js';
import { renderShell } from '../ui/shell.js';
import { renderEntriesCount } from '../ui/views/statsView.js';

/**
 * Тренажёр: контроллер, управление им (кнопки, клавиши, адрес, свайп) и действия у полей ответа.
 * @param {{ state: object, storage: object, sound: object, isFadeEnabled: () => boolean }} deps
 * @returns {ReturnType<typeof createTrainer>}
 */
function initTrainer({ state, storage, sound, isFadeEnabled }) {
  const trainer = createTrainer({
    pages,
    state,
    storage,
    picker: new RandomPagePicker(pages.length, Math.random, { cooldownMs: RANDOM_CYCLE_PAUSE_MS }),
    isFadeEnabled,
    sound,
  });
  trainer.init();

  bindTrainerControls(trainer, { sound });
  bindHotkeys(trainer);
  bindHistoryNavigation(trainer);
  bindSwipeNavigation(trainer, { state, totalPages: pages.length, isFadeEnabled });

  const speaker = createAnswerSpeaker(state);
  initSpeakAnswer(speaker);
  initAddWordHint({ sound });
  initTouchActions({ speaker, sound });
  return trainer;
}

/** Панель настроек: каждая настройка запоминается в storage и применяется сразу. */
function initSettings({ state, storage, sound, trainer }) {
  initNavigationMode(storage, trainer);
  initFontSize();
  const backgroundColor = initBackgroundColor(storage);
  initTheme(storage, backgroundColor, { sound });
  initUserFont(storage, state, { sound });
  initPanelSound({ sound });
  initResetSettings(storage);
}

/** Собирает приложение из модулей: порядок вызовов важен, поэтому он записан только здесь. */
export function bootstrap() {
  const storage = userStorage;
  const state = createAppState(storage);

  renderShell(elements.main, { state, storage });
  renderEntriesCount(countEntries(pages));

  // звуковые эффекты: включены ли они, решает state.sound (опция «Звук» в панели настроек)
  const sound = initSound(state);
  const { isFadeEnabled } = initVisibilitySettings(storage);

  const trainer = initTrainer({ state, storage, sound, isFadeEnabled });
  initSettings({ state, storage, sound, trainer });

  initSpoiler();
  initPlainTextPaste();
  bindKeyboardActivation(elements.settingsLabel);

  // оффлайн-режим (PWA)
  registerServiceWorkerOnLoad();
}
