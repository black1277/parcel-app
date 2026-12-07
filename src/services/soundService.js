import { SOUND_DEFINITIONS, SOUND_MASTER_VOLUME } from '../config/sounds.js';

/** Нарастание громкости ноты, с (убирает щелчок в начале). */
const ATTACK_S = 0.008;
/** Почти ноль: экспоненциальная рампа не умеет доходить до точного нуля. */
const SILENCE = 0.0001;
/** Запас после конца ноты, прежде чем остановить осциллятор, с. */
const STOP_MARGIN_S = 0.02;

function createBrowserContext() {
  const Context = globalThis.AudioContext ?? globalThis.webkitAudioContext;
  return Context ? new Context() : null;
}

/**
 * Проигрывание звуковых эффектов через Web Audio API.
 * Контекст создаётся лениво (браузеры разрешают звук только после действия пользователя),
 * любые сбои звука тихо игнорируются — на работу тренажёра они влиять не должны.
 *
 * @param {object} [options]
 * @param {() => boolean} [options.isEnabled] включён ли звук (настройка «Звук»)
 * @param {() => (AudioContext | null)} [options.createContext] фабрика контекста (подменяется в тестах)
 */
export function createSoundService({
  isEnabled = () => true,
  createContext = createBrowserContext,
} = {}) {
  let context = null;
  let master = null;
  let unsupported = false;

  function ensureContext() {
    if (context) return context;
    if (unsupported) return null;
    try {
      context = createContext();
    } catch {
      context = null;
    }
    if (!context) {
      unsupported = true;
      return null;
    }
    master = context.createGain();
    master.gain.value = SOUND_MASTER_VOLUME;
    master.connect(context.destination);
    return context;
  }

  function resumeIfNeeded(ctx) {
    if (ctx.state !== 'suspended') return;
    try {
      Promise.resolve(ctx.resume()).catch(() => {});
    } catch {
      /* звук недоступен — не страшно */
    }
  }

  function scheduleNote(ctx, { freq, start, duration, gain, type, glideTo }) {
    const begin = ctx.currentTime + start;
    const end = begin + duration;

    const oscillator = ctx.createOscillator();
    const envelope = ctx.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(freq, begin);
    if (glideTo) oscillator.frequency.exponentialRampToValueAtTime(glideTo, end);

    envelope.gain.setValueAtTime(SILENCE, begin);
    envelope.gain.exponentialRampToValueAtTime(gain, begin + Math.min(ATTACK_S, duration / 2));
    envelope.gain.exponentialRampToValueAtTime(SILENCE, end);

    oscillator.connect(envelope);
    envelope.connect(master);
    oscillator.onended = () => {
      oscillator.disconnect();
      envelope.disconnect();
    };
    oscillator.start(begin);
    oscillator.stop(end + STOP_MARGIN_S);
  }

  return {
    /**
     * Подготавливает звук: создаёт и «будит» аудиоконтекст. Вызывается из обработчика
     * действия пользователя — Safari/iOS иначе не дадут играть звуки из таймеров и анимаций.
     */
    unlock() {
      if (!isEnabled()) return;
      const ctx = ensureContext();
      if (ctx) resumeIfNeeded(ctx);
    },

    /**
     * @param {string} effect одно из значений SOUND_EFFECTS
     * @returns {boolean} true, если звук запущен
     */
    play(effect) {
      if (!isEnabled()) return false;
      const notes = SOUND_DEFINITIONS[effect];
      if (!notes) return false;

      try {
        const ctx = ensureContext();
        if (!ctx) return false;
        resumeIfNeeded(ctx);
        notes.forEach((item) => scheduleNote(ctx, item));
        return true;
      } catch (error) {
        console.warn('Не удалось проиграть звук:', error);
        return false;
      }
    },
  };
}

/** Проигрыватель-заглушка: подставляется там, где звук не передали (в тестах и по умолчанию). */
export const silentSound = Object.freeze({
  play: () => false,
  unlock() {},
});
