/**
 * Записывающий «тренажёр»: любой вызов trainer.метод(аргументы) попадает в журнал calls
 * как [метод, ...аргументы]. Когда тесту важно только, что дёрнули и с чем,
 * а не что при этом произошло.
 */
export function createTrainerSpy() {
  const calls = [];
  const trainer = new Proxy(
    {},
    {
      get: (_, method) => (method === 'then' ? undefined : (...args) => calls.push([method, ...args])),
    },
  );
  return { trainer, calls };
}

/** Записывающий звук: play() складывает эффекты в played и возвращает true. */
export function createSoundSpy() {
  const played = [];
  return {
    played,
    sound: { play: (effect) => (played.push(effect), true), unlock() {} },
  };
}

/** Событие клавиатуры/мыши с записью preventDefault и stopPropagation. */
export function createEvent(props = {}) {
  const event = {
    defaultPrevented: false,
    propagationStopped: false,
    immediatePropagationStopped: false,
    preventDefault() {
      event.defaultPrevented = true;
    },
    stopPropagation() {
      event.propagationStopped = true;
    },
    stopImmediatePropagation() {
      event.immediatePropagationStopped = true;
    },
    ...props,
  };
  return event;
}
