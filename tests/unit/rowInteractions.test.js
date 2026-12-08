import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, test } from 'node:test';
import { SOUND_EFFECTS } from '../../src/config/sounds.js';
import { isHinted } from '../../src/features/row/answerRow.js';
import { bindRowInteractions } from '../../src/features/row/rowInteractions.js';

/**
 * Обработчики строк на панели: двойной клик (показать ответ), уход фокуса, наведение и клик
 * по кнопке help. Ввод с клавиатуры и звук «правильного ответа» проверяет
 * correctAnswerSound.test.js. Строка и панель — лёгкие имитации DOM.
 */

const ANSWER = 'Hello big world';

function createClassList() {
  const classes = new Set();
  return {
    add: (...names) => names.forEach((name) => classes.add(name)),
    remove: (...names) => names.forEach((name) => classes.delete(name)),
    contains: (name) => classes.has(name),
    toggle(name, force) {
      const on = force ?? !classes.has(name);
      if (on) classes.add(name);
      else classes.delete(name);
      return on;
    },
  };
}

/** Строка с полем ответа; help-кнопка появляется, когда ответ в поле неверный. */
function createRow(answer = ANSWER) {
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
    closest: () => row,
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
      return null;
    },
  };
  prompt.parentElement = row;
  return { row, editor, prompt, helpButton };
}

function createPanel({ contains = true } = {}) {
  const handlers = {};
  return {
    handlers,
    addEventListener: (type, handler) => {
      handlers[type] = handler;
    },
    contains: () => contains,
  };
}

let savedDocument;

beforeEach(() => {
  savedDocument = globalThis.document;
  globalThis.document = {
    createElement: (tag) => ({ tag, textContent: '', contentEditable: '', classList: { add() {} } }),
  };
});

afterEach(() => {
  globalThis.document = savedDocument;
});

/** Панель с обработчиками и журналом звуков. */
function setup(panelOptions) {
  const panel = createPanel(panelOptions);
  const sounds = [];
  bindRowInteractions(panel, { onSound: (effect) => sounds.push(effect) });
  return { panel, sounds, ...createRow() };
}

/** Событие click по кнопке help, запоминающее, что его остановили. */
const helpClick = (target) => ({
  target,
  stopped: false,
  stopPropagation() {
    this.stopped = true;
  },
});

describe('двойной клик по предложению', () => {
  test('подставляет правильный ответ, сохраняет прежний текст в подсказке и играет звук', () => {
    const { panel, row, editor, prompt, sounds } = setup();
    editor.innerText = 'my try';
    panel.handlers.dblclick({ target: prompt });

    assert.equal(editor.innerText, ANSWER);
    assert.equal(editor.title, 'my try');
    assert.ok(editor.classList.contains('done'), 'поле стало правильным');
    assert.equal(isHinted(row), true);
    assert.deepEqual(sounds, [SOUND_EFFECTS.DOUBLE_CLICK]);
  });

  test('двойной клик вне предложения игнорируется', () => {
    const { panel, editor, sounds } = setup();
    panel.handlers.dblclick({ target: { closest: () => null } });

    assert.equal(editor.innerText, '');
    assert.deepEqual(sounds, []);
  });

  test('предложение вне панели игнорируется', () => {
    const { panel, editor, prompt, sounds } = setup({ contains: false });
    panel.handlers.dblclick({ target: prompt });

    assert.equal(editor.innerText, '');
    assert.deepEqual(sounds, []);
  });
});

describe('уход фокуса из поля', () => {
  test('проверяет ответ (например, после вставки текста), звук правильного ответа не играет', () => {
    const { panel, editor, sounds } = setup();
    editor.innerText = ANSWER;
    panel.handlers.focusout({ target: editor });

    assert.ok(editor.classList.contains('done'));
    assert.deepEqual(sounds, []);
  });

  test('неверный ответ помечается как ошибка', () => {
    const { panel, editor } = setup();
    editor.innerText = 'Bye';
    panel.handlers.focusout({ target: editor });

    assert.ok(editor.classList.contains('err'));
    assert.ok(!editor.classList.contains('done'));
  });

  test('уход фокуса с других элементов игнорируется', () => {
    const { panel, editor } = setup();
    editor.innerText = ANSWER;
    panel.handlers.focusout({ target: { matches: () => false } });

    assert.ok(!editor.classList.contains('done'));
  });
});

describe('наведение на help', () => {
  test('убирает фокус из поля, чтобы подсветка не конфликтовала с курсором', () => {
    const { panel, editor, helpButton } = setup();
    panel.handlers.mouseover({ target: helpButton });
    assert.equal(editor.blurred, 1);
  });

  test('наведение на другие элементы ничего не делает', () => {
    const { panel, editor } = setup();
    panel.handlers.mouseover({ target: { matches: () => false } });
    assert.equal(editor.blurred, 0);
  });
});

describe('клик по help', () => {
  test('подчёркивает совпадающее начало ответа, остальной текст оставляет как есть', () => {
    const { panel, editor, helpButton, sounds } = setup();
    editor.innerText = 'HELLO  bxg';
    const event = helpClick(helpButton);
    panel.handlers.click(event);

    const [matched, rest] = editor.replaced;
    assert.equal(matched.tag, 'u');
    assert.equal(matched.contentEditable, 'false', 'подчёркнутую часть нельзя редактировать');
    assert.equal(matched.textContent, 'Hello b');
    assert.equal(rest, 'xg');
    assert.deepEqual(sounds, [SOUND_EFFECTS.HELP]);
  });

  test('клик останавливается: Ctrl + клик на панели не принимает его за свой', () => {
    const { panel, editor, helpButton } = setup();
    editor.innerText = 'Hello';
    const event = helpClick(helpButton);
    panel.handlers.click(event);
    assert.equal(event.stopped, true);
  });

  test('первая буква каждого предложения в подчёркнутой части — заглавная', () => {
    const { panel, row, editor, helpButton } = setup();
    row.dataset.lang = 'Yes! ok? fine. go home';
    editor.innerText = 'yes! ok? fine. go hxme';
    panel.handlers.click(helpClick(helpButton));

    assert.equal(editor.replaced[0].textContent, 'Yes! Ok? Fine. Go h');
  });

  test('если ничего не совпало, подчёркнутая часть пустая, весь текст остаётся как есть', () => {
    const { panel, editor, helpButton } = setup();
    editor.innerText = 'Bye now';
    panel.handlers.click(helpClick(helpButton));

    const [matched, rest] = editor.replaced;
    assert.equal(matched.textContent, '');
    assert.equal(rest, 'bye now');
  });

  test('полностью верное начало подчёркивается целиком', () => {
    const { panel, editor, helpButton } = setup();
    editor.innerText = 'hello big';
    panel.handlers.click(helpClick(helpButton));

    const [matched, rest] = editor.replaced;
    assert.equal(matched.textContent, 'Hello big');
    assert.equal(rest, '');
  });

  test('клик вне кнопки help игнорируется и не останавливается', () => {
    const { panel, editor, sounds } = setup();
    editor.innerText = 'Hello';
    const event = helpClick({ closest: () => null });
    panel.handlers.click(event);

    assert.equal(event.stopped, false);
    assert.equal(editor.replaced, null);
    assert.deepEqual(sounds, []);
  });

  test('кнопка help вне панели игнорируется', () => {
    const { panel, editor, helpButton, sounds } = setup({ contains: false });
    editor.innerText = 'Hello';
    const event = helpClick(helpButton);
    panel.handlers.click(event);

    assert.equal(event.stopped, false);
    assert.equal(editor.replaced, null);
    assert.deepEqual(sounds, []);
  });

  test('если в строке нет поля ответа, ничего не происходит', () => {
    const { panel, row, helpButton, sounds } = setup();
    row.querySelector = () => null;
    assert.doesNotThrow(() => panel.handlers.click(helpClick(helpButton)));
    assert.deepEqual(sounds, []);
  });
});

describe('без обработчика звука', () => {
  test('двойной клик и help работают молча', () => {
    const panel = createPanel();
    bindRowInteractions(panel);
    const { editor, prompt, helpButton } = createRow();

    assert.doesNotThrow(() => panel.handlers.dblclick({ target: prompt }));
    assert.equal(editor.innerText, ANSWER);

    editor.innerText = 'hello';
    assert.doesNotThrow(() => panel.handlers.click(helpClick(helpButton)));
    assert.equal(editor.replaced[0].textContent, 'Hello');
  });
});