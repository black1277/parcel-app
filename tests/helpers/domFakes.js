import { createClassList } from './classList.js';

/**
 * Универсальная заглушка DOM-элемента: читать и вызывать можно любое свойство,
 * записанные значения запоминаются. Для кода, которому нужно «просто что-то, что не упадёт».
 */
export function stub(initial = {}) {
  const store = { ...initial };
  const proxy = new Proxy(function () {}, {
    get(_, prop) {
      if (prop in store) return store[prop];
      if (prop === Symbol.iterator) return function* () {};
      if (prop === Symbol.toPrimitive) return () => '';
      if (prop === 'then') return undefined;
      if (prop === 'length') return 0;
      return proxy;
    },
    set(_, prop, value) {
      store[prop] = value;
      return true;
    },
    apply: () => proxy,
  });
  return proxy;
}

/** Элемент, на который вешают обработчики и «нажимают» через dispatch(тип, событие). */
export function createEventTarget(props = {}) {
  const handlers = {};
  return {
    classList: createClassList(),
    handlers,
    addEventListener: (type, handler) => {
      handlers[type] = handler;
    },
    dispatch: (type, event = {}) => handlers[type]?.(event),
    ...props,
  };
}

/** Панель тренажёра: обработчики по типу события; contains — «лежит ли элемент в панели». */
export function createPanel({ contains = true } = {}) {
  return createEventTarget({ contains: () => contains });
}

/** Результат document.createElement для кнопок и подчёркиваний, которые создаёт код строки. */
export const fakeCreateElement = (tag) => ({
  tag,
  textContent: '',
  type: '',
  contentEditable: '',
  classList: { add() {} },
});

/** Цель события, не относящаяся к строке: ни поле, ни кнопка, ни предложение. */
export const outsideTarget = Object.freeze({ closest: () => null, matches: () => false });

/**
 * Строка тренажёра: предложение, поле ответа и кнопка help.
 * Знает ровно столько DOM, сколько нужно answerRow / rowInteractions / addWordHint.
 *  editor.replaced — что передали в replaceChildren, editor.blurred — сколько раз снимали фокус.
 */
export function createRowFake(answer = 'Hello big world') {
  const helpButton = {
    closest: (selector) => (selector === '.help-btn' ? helpButton : row),
    matches: (selector) => selector === '.help-btn',
  };
  const editor = {
    innerText: '',
    title: '',
    blurred: 0,
    replaced: null,
    classList: createClassList(),
    matches: (selector) => selector.includes('contenteditable'),
    closest: (selector) => (selector === '.el' ? row : editor),
    blur() {
      editor.blurred += 1;
    },
    replaceChildren(...nodes) {
      editor.replaced = nodes;
    },
  };
  const prompt = { parentElement: null, closest: () => prompt };
  const row = {
    dataset: { lang: answer },
    dispatchEvent() {},
    querySelector(selector) {
      if (selector.includes('contenteditable')) return editor;
      if (selector === '.editor-wrap') return { append() {} };
      return null; // кнопки help в разметке нет
    },
  };
  prompt.parentElement = row;
  return { row, editor, prompt, helpButton };
}
