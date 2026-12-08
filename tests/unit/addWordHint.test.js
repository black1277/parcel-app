import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, test } from 'node:test';
import { SOUND_EFFECTS } from '../../src/config/sounds.js';
import { addNextWord, initAddWordHint } from '../../src/features/row/addWordHint.js';
import { isHinted } from '../../src/features/row/answerRow.js';

/**
 * Подсказка «следующее слово»: addNextWord добавляет слово в поле строки,
 * initAddWordHint включает её по Ctrl + клику. Строка и панель — лёгкие имитации DOM
 * (как в correctAnswerSound.test.js), курсор и выделение — записывающие заглушки.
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

function createRow(answer = ANSWER) {
  const editor = {
    innerText: '',
    title: '',
    classList: createClassList(),
    closest: (selector) => (selector === '.el' ? row : editor),
  };
  const row = {
    dataset: { lang: answer },
    dispatchEvent() {},
    querySelector(selector) {
      if (selector.includes('contenteditable')) return editor;
      if (selector === '.editor-wrap') return { append() {} };
      return null; // кнопки help нет
    },
  };
  return { row, editor };
}

function createPanel() {
  const panel = {
    handlers: {},
    addEventListener: (type, handler) => {
      panel.handlers[type] = handler;
    },
  };
  return panel;
}

const outsideEditor = { closest: () => null };

let saved;
let selection;

beforeEach(() => {
  saved = { document: globalThis.document, window: globalThis.window };
  selection = { ranges: [], collapsedToEnd: null, cleared: 0 };

  const panel = createPanel();
  globalThis.document = {
    getElementById: (id) => (id === 'panel' ? panel : null),
    createElement: () => ({ classList: { add() {} }, type: '', textContent: '' }),
    createRange: () => ({
      selectNodeContents() {},
      collapse(toStart) {
        selection.collapsedToEnd = toStart === false;
      },
    }),
    panel,
  };
  globalThis.window = {
    getSelection: () => ({
      removeAllRanges: () => (selection.cleared += 1),
      addRange: (range) => selection.ranges.push(range),
    }),
  };
});

afterEach(() => {
  for (const [key, value] of Object.entries(saved)) {
    if (value === undefined) delete globalThis[key];
    else globalThis[key] = value;
  }
});

describe('addNextWord', () => {
  test('в пустое поле добавляется первое слово, строка помечается как «с подсказкой»', () => {
    const { row, editor } = createRow();
    assert.equal(addNextWord(row, { keepFocus: false }), true);
    assert.equal(editor.innerText, 'Hello');
    assert.equal(isHinted(row), true);
  });

  test('к верному началу ответа добавляется следующее слово, регистр ввода не важен', () => {
    const { row, editor } = createRow();
    editor.innerText = 'hello';
    addNextWord(row, { keepFocus: false });
    assert.equal(editor.innerText, 'Hello big');
  });

  test('последнее слово делает поле правильным (зелёным)', () => {
    const { row, editor } = createRow();
    editor.innerText = 'Hello big';
    addNextWord(row, { keepFocus: false });
    assert.equal(editor.innerText, 'Hello big world');
    assert.ok(editor.classList.contains('done'));
  });

  test('если начало ответа неверное или слов уже хватает, ничего не меняется', () => {
    for (const typed of ['Bye', 'Hello big world', 'Hello big world again']) {
      const { row, editor } = createRow();
      editor.innerText = typed;
      assert.equal(addNextWord(row, { keepFocus: false }), false, typed);
      assert.equal(editor.innerText, typed);
      assert.equal(isHinted(row), false, 'подсказка не использована');
    }
  });

  test('keepFocus ставит курсор в конец поля, без него выделение не трогается', () => {
    const withFocus = createRow();
    addNextWord(withFocus.row, { keepFocus: true });
    assert.equal(selection.cleared, 1);
    assert.equal(selection.collapsedToEnd, true);
    assert.equal(selection.ranges.length, 1);

    selection.cleared = 0;
    selection.ranges.length = 0;
    const withoutFocus = createRow();
    addNextWord(withoutFocus.row, { keepFocus: false });
    assert.equal(selection.cleared, 0);
    assert.equal(selection.ranges.length, 0);
  });

  test('по умолчанию курсор возвращается в поле', () => {
    addNextWord(createRow().row);
    assert.equal(selection.ranges.length, 1);
  });

  test('если слово не добавлено, курсор не двигается', () => {
    const { row, editor } = createRow();
    editor.innerText = 'Bye';
    addNextWord(row, { keepFocus: true });
    assert.equal(selection.ranges.length, 0);
  });
});

describe('initAddWordHint', () => {
  function setup() {
    const played = [];
    initAddWordHint({ sound: { play: (effect) => played.push(effect) } });
    const { row, editor } = createRow();
    const click = (target, ctrlKey = true) =>
      document.panel.handlers.click({ ctrlKey, target });
    return { row, editor, played, click };
  }

  test('Ctrl + клик по полю добавляет слово и играет звук подсказки', () => {
    const { editor, played, click } = setup();
    click(editor);
    assert.equal(editor.innerText, 'Hello');
    assert.deepEqual(played, [SOUND_EFFECTS.HINT]);
    assert.equal(selection.ranges.length, 1, 'курсор стоит в конце поля');
  });

  test('несколько щелчков подряд набирают ответ целиком, по зелёному полю слова не добавляются', () => {
    const { row, editor, played, click } = setup();
    click(editor);
    click(editor);
    click(editor);
    assert.equal(editor.innerText, ANSWER);
    assert.ok(editor.classList.contains('done'));

    click(editor); // поле уже правильное — тут Ctrl + клик озвучивает ответ (speakAnswer.js)
    assert.equal(editor.innerText, ANSWER);
    assert.equal(played.length, 3);
    assert.equal(isHinted(row), true);
  });
  
  test('если слово добавить нельзя (начало ответа неверное), текст и звук не меняются', () => {
    const { row, editor, played, click } = setup();
    editor.innerText = 'Bye';
    click(editor);

    assert.equal(editor.innerText, 'Bye');
    assert.deepEqual(played, [], 'звук подсказки не играет');
    assert.equal(isHinted(row), false);
    assert.equal(selection.ranges.length, 0, 'курсор не двигается');
  });
  
  test('клик без Ctrl игнорируется', () => {
    const { editor, played, click } = setup();
    click(editor, false);
    assert.equal(editor.innerText, '');
    assert.deepEqual(played, []);
  });

  test('Ctrl + клик вне поля ответа игнорируется', () => {
    const { editor, played, click } = setup();
    click(outsideEditor);
    assert.equal(editor.innerText, '');
    assert.deepEqual(played, []);
  });

  test('без переданного звука работает молча', () => {
    initAddWordHint();
    const { editor } = createRow();
    assert.doesNotThrow(() => document.panel.handlers.click({ ctrlKey: true, target: editor }));
    assert.equal(editor.innerText, 'Hello');
  });
});