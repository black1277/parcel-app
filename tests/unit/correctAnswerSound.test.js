import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';
import { addNextWord } from '../../src/features/row/addWordHint.js';
import { isHinted, revealAnswer } from '../../src/features/row/answerRow.js';
import { bindRowInteractions } from '../../src/features/row/rowInteractions.js';

/**
 * Лёгкая имитация DOM: ровно столько, сколько нужно строке тренажёра.
 * (jsdom в проекте нет, а проверяется только логика «сам набрал / подсказка».)
 */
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

function createRow(answer) {
  const editor = {
    innerText: '',
    title: '',
    classList: createClassList(),
    matches: () => true,
    closest: () => row,
  };
  const wrap = { append() {} };
  const row = {
    dataset: { lang: answer },
    dispatchEvent() {},
    querySelector(selector) {
      if (selector.includes('contenteditable')) return editor;
      if (selector === '.editor-wrap') return wrap;
      return null; // кнопки help нет
    },
  };
  return { row, editor };
}

function createPanel() {
  const handlers = {};
  return {
    handlers,
    addEventListener: (type, handler) => {
      handlers[type] = handler;
    },
    contains: () => true,
  };
}

/** Пользователь печатает: текст поля меняется, браузер присылает input. */
const type = (panel, editor, text) => {
  editor.innerText = text;
  panel.handlers.input({ target: editor });
};

let originalDocument;
beforeEach(() => {
  originalDocument = globalThis.document;
  // validateRow создаёт кнопку help для неверного ответа
  globalThis.document = {
    createElement: () => ({ classList: { add() {} }, type: '', textContent: '' }),
  };
});
afterEach(() => {
  globalThis.document = originalDocument;
});

function setup(answer = 'Hello big world') {
  const { row, editor } = createRow(answer);
  const panel = createPanel();
  const correct = [];
  bindRowInteractions(panel, { onSound: (r) => correct.push(r) });
  return { row, editor, panel, correct };
}

test('правильный ответ, набранный самим пользователем, даёт звук — один раз', () => {
  const { editor, panel, correct } = setup();

  type(panel, editor, 'Hel');
  type(panel, editor, 'Hello big');
  assert.equal(correct.length, 0, 'пока ответ неполный — тишина');

  type(panel, editor, 'hello big world');

  assert.ok(editor.classList.contains('done'));

  type(panel, editor, 'hello big world '); // ещё символ (пробел) — всё ещё верно
  assert.equal(correct.length, 1, 'пока ответ остаётся верным, звук не повторяется');
});

test('неверный ответ звука не даёт', () => {
  const { editor, panel, correct } = setup();
  type(panel, editor, 'hello small world');
  assert.equal(correct.length, 0);
  assert.ok(editor.classList.contains('err'));
});

test('исправил ошибку и ответ снова верный — звук играет снова', () => {
  const { editor, panel, correct } = setup('Yes');
  type(panel, editor, 'yes');
  type(panel, editor, 'yess');
  type(panel, editor, 'yes');
  assert.equal(correct.length, 2);
});

test('двойной клик / «показать все»: ответ подставлен, звука нет', () => {
  const { row, editor, panel, correct } = setup();
  revealAnswer(row);
  assert.ok(editor.classList.contains('done'));
  assert.ok(isHinted(row));
  assert.equal(correct.length, 0, 'подстановка не вызывает input');

  // и даже если пользователь потом сам перебьёт ответ — подсказка уже использована
  type(panel, editor, 'hello');
  type(panel, editor, 'hello big world');
  assert.equal(correct.length, 0);
});

test('подсказка «+ слово»: последовательные слова звука не дают, дописанный хвост — тоже', () => {
  const { row, editor, panel, correct } = setup();

  assert.equal(addNextWord(row, { keepFocus: false }), true);
  assert.equal(editor.innerText, 'Hello');
  assert.ok(isHinted(row));

  type(panel, editor, 'Hello big world'); // остаток дописан вручную
  assert.ok(editor.classList.contains('done'));
  assert.equal(correct.length, 0, 'подсказкой пользовались — самостоятельным ответ не считается');
});

test('без обработчика onCorrectAnswer ввод работает как раньше', () => {
  const { row, editor } = createRow('Hi');
  const panel = createPanel();
  bindRowInteractions(panel);
  assert.doesNotThrow(() => type(panel, editor, 'hi'));
  assert.ok(editor.classList.contains('done'));
  assert.equal(isHinted(row), false);
});
