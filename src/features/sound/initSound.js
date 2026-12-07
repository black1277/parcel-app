import { createSoundService } from '../../services/soundService.js';

/** События, в обработчиках которых браузеры разрешают запустить звук. */
const UNLOCK_EVENTS = ['pointerdown', 'keydown', 'touchend'];

/**
 * Создаёт проигрыватель звуковых эффектов. Включён ли звук, решает состояние приложения
 * (state.sound); меняется оно через trainer.setSound, как и остальные настройки.
 * @param {{ sound: boolean }} state
 * @param {{ unlock(): void, play(effect: string): boolean }} [service] подменяется в тестах
 * @returns {{ unlock(): void, play(effect: string): boolean }} то, что передаётся в остальные модули
 */
export function initSound(state, service) {
  const sound = service ?? createSoundService({ isEnabled: () => state.sound });

  // первое же действие пользователя «будит» аудио заранее, чтобы звуки,
  // которые играют не прямо в обработчике (после анимации свайпа), не блокировались
  const unlock = () => sound.unlock();
  UNLOCK_EVENTS.forEach((type) =>
    document.addEventListener(type, unlock, { once: true, passive: true, capture: true }),
  );

  return sound;
}
