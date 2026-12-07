/**
 * Звуковые эффекты интерфейса. Файлов нет: каждый звук синтезируется Web Audio API
 * из нескольких коротких нот, поэтому он работает оффлайн и ничего не весит.
 *
 * Нота:
 *  freq     — частота, Гц;
 *  start    — задержка от начала эффекта, с;
 *  duration — длительность, с;
 *  gain     — громкость ноты (0–1], общая громкость задаётся SOUND_MASTER_VOLUME;
 *  type     — форма волны oscillator ('sine' | 'triangle' | 'square' | 'sawtooth');
 *  glideTo  — (необязательно) частота, к которой нота плавно «съезжает» к концу.
 */

/** Имена эффектов — их передают в sound.play(). */
export const SOUND_EFFECTS = Object.freeze({
  /** ответ набран правильно (без подсказок) */
  CORRECT: 'correct',
  /** переход на другую страницу */
  PAGE: 'page',
  /** переключение rus / eng */
  LANGUAGE: 'language',
  /** переключатель «перемешать» */
  SHUFFLE: 'shuffle',
  PANEL_OPEN: 'panelOpen',
  PANEL_CLOSE: 'panelClose',
  THEME_LIGHT: 'themeLight',
  THEME_DARK: 'themeDark',
  /** смена шрифта (встроенного или своего) */
  FONT: 'font',
  SEARCH_OK: 'searchOk',
  SEARCH_NO: 'searchNo',
  SHOW_ALL: 'showAll',
  DOUBLE_CLICK: 'doubleClick',
  /** подсказка: добавлено следующее слово ответа */
  HINT: 'hint',
  /** help: подсветка совпавшей части ответа */
  HELP: 'help',
});

/** Общая громкость всех эффектов (0–1): звуки должны быть ненавязчивыми. */
export const SOUND_MASTER_VOLUME = 0.3;

const note = (freq, start, duration, gain, type = 'sine', glideTo) =>
  Object.freeze({ freq, start, duration, gain, type, ...(glideTo ? { glideTo } : {}) });

const shuffleBlips = [700, 520, 880, 610, 960, 740].map((freq, index) =>
  note(freq, index * 0.045, 0.05, 0.3, 'triangle'),
);

export const SOUND_DEFINITIONS = Object.freeze({
  // восходящее «динь»: ми – соль – до
  [SOUND_EFFECTS.CORRECT]: Object.freeze([
    note(659.25, 0, 0.18, 0.5),
    note(783.99, 0.09, 0.18, 0.5),
    note(1046.5, 0.18, 0.4, 0.55),
    note(2093, 0.18, 0.25, 0.12),
  ]),
  // мягкий «шелест» страницы
  [SOUND_EFFECTS.PAGE]: Object.freeze([
    note(520, 0, 0.11, 0.35, 'triangle', 760),
    note(900, 0.05, 0.06, 0.12),
  ]),
  [SOUND_EFFECTS.LANGUAGE]: Object.freeze([
    note(600, 0, 0.07, 0.35, 'triangle'),
    note(900, 0.07, 0.09, 0.35, 'triangle'),
  ]),
  [SOUND_EFFECTS.SHUFFLE]: Object.freeze(shuffleBlips),
  [SOUND_EFFECTS.PANEL_OPEN]: Object.freeze([
    note(330, 0, 0.16, 0.4, 'sine', 560),
    note(840, 0.1, 0.1, 0.2),
  ]),
  [SOUND_EFFECTS.PANEL_CLOSE]: Object.freeze([
    note(560, 0, 0.16, 0.4, 'sine', 330),
    note(420, 0.08, 0.1, 0.2),
  ]),
  // светлая тема — вверх, тёмная — вниз
  [SOUND_EFFECTS.THEME_LIGHT]: Object.freeze([
    note(523.25, 0, 0.12, 0.45),
    note(783.99, 0.1, 0.22, 0.45),
  ]),
  [SOUND_EFFECTS.THEME_DARK]: Object.freeze([
    note(392, 0, 0.12, 0.45),
    note(261.63, 0.1, 0.26, 0.45),
  ]),
  [SOUND_EFFECTS.FONT]: Object.freeze([
    note(1200, 0, 0.05, 0.25, 'triangle', 800),
    note(600, 0.04, 0.06, 0.25, 'triangle'),
  ]),
  [SOUND_EFFECTS.SEARCH_OK]: Object.freeze([
    note(523, 0, 0.12, 0.45, 'sine'),
    note(659, 0.12, 0.12, 0.45, 'sine'),
    note(784, 0.24, 0.25, 0.45, 'sine'),
  ]),
  [SOUND_EFFECTS.SEARCH_NO]: Object.freeze([
    note(220, 0, 0.18, 0.45, 'sawtooth'),
    note(180, 0.18, 0.25, 0.45, 'sawtooth'),
  ]),
  // быстрый восходящий «каскад»: всё раскрывается разом
  [SOUND_EFFECTS.SHOW_ALL]: Object.freeze(
    [392, 493.88, 587.33, 783.99, 987.77].map((freq, index) =>
      note(freq, index * 0.05, 0.09, 0.3, 'triangle'),
    ),
  ),
  [SOUND_EFFECTS.DOUBLE_CLICK]: Object.freeze([
    note(659, 0, 0.07, 0.45, 'triangle'),
    note(880, 0.07, 0.09, 0.45, 'triangle'),
    note(659, 0.16, 0.07, 0.45, 'triangle'),
    note(1046, 0.23, 0.22, 0.45, 'triangle'),
  ]),
  // «озарение»: быстрый взлёт вверх
  [SOUND_EFFECTS.HINT]: Object.freeze([
    note(700, 0, 0.12, 0.35, 'sine', 1400),
    note(1400, 0.1, 0.08, 0.15),
  ]),
  // мягкий «пинг» с эхом
  [SOUND_EFFECTS.HELP]: Object.freeze([note(784, 0, 0.18, 0.35), note(784, 0.14, 0.18, 0.12)]),
});
