import assert from 'node:assert/strict';
import { beforeEach, describe, test } from 'node:test';
import { SOUND_EFFECTS } from '../../../../src/config/sounds.js';
import { addNextWord, initAddWordHint } from '../../../../src/features/row/addWordHint.js';
import { isHinted } from '../../../../src/features/row/answerRow.js';
import {
  createPanel,
  createRowFake,
  fakeCreateElement,
  outsideTarget,
} from '../../../helpers/domFakes.js';
import { useGlobals } from '../../../helpers/globals.js';

/**
 * Подсказка «следующее слово»: addNextWord добавляет слово в поле строки,
 * initAddWordHint включает её по Ctrl + клику. Курсор и выделение — записывающие заглушки.
 */

const ANSWER = 'Hello big world';
const globals = useGlobals();
let panel;
let selection;

beforeEach(() => {
  panel = createPanel();
  selection = { ranges: [], collapsedToEnd: null, cleared: 0 };
  globals.set({
    document: {
      getElementById: (id) => (id === 'panel' ? panel : null),
      createElement: fakeCreateElement,
      createRange: () => ({
        selectNodeContents() {},
        collapse(toStart) {
          selection.collapsedToEnd = toStart === false;
        },
      }),
    },
    window: {
      getSelection: () => ({
        removeAllRanges: () => (selection.cleared += 1),
        addRange: (range) => selection.ranges.push(range),
      }),
    },
  });
});

describe('addNextWord', () => {
  test('в пустое поле добавляется первое слово, строка помечается как «с подсказкой»', () => {
    const { row, editor } = createRowFake();
    assert.equal(addNextWord(row, { keepFocus: false }), true);
    assert.equal(editor.innerText, 'Hello');
    assert.equal(isHinted(row), true);
  });

  test('к верному началу ответа добавляется следующее слово, регистр ввода не важен', () => {
    const { row, editor } = createRowFake();
    editor.innerText = 'hello';
    addNextWord(row, { keepFocus: false });
    assert.equal(editor.innerText, 'Hello big');
  });

  test('последнее слово делает поле правильным (зелёным)', () => {
    const { row, editor } = createRowFake();
    editor.innerText = 'Hello big';
    addNextWord(row, { keepFocus: false });
    assert.equal(editor.innerText, ANSWER);
    assert.ok(editor.classList.contains('done'));
  });

  test('если начало ответа неверное или слов уже хватает, ничего не меняется', () => {
    for (const typed of ['Bye', ANSWER, `${ANSWER} again`]) {
      const { row, editor } = createRowFake();
      editor.innerText = typed;
      assert.equal(addNextWord(row, { keepFocus: false }), false, typed);
      assert.equal(editor.innerText, typed);
      assert.equal(isHinted(row), false, 'подсказка не использована');
    }
  });

  describe('курсор', () => {
    test('keepFocus ставит курсор в конец поля', () => {
      addNextWord(createRowFake().row, { keepFocus: true });
      assert.equal(selection.cleared, 1);
      assert.equal(selection.collapsedToEnd, true);
      assert.equal(selection.ranges.length, 1);
    });

    test('по умолчанию курсор тоже возвращается в поле', () => {
      addNextWord(createRowFake().row);
      assert.equal(selection.ranges.length, 1);
    });

    test('без keepFocus выделение не трогается (на телефоне не открывается клавиатура)', () => {
      addNextWord(createRowFake().row, { keepFocus: false });
      assert.equal(selection.cleared, 0);
      assert.equal(selection.ranges.length, 0);
    });

    test('если слово не добавлено, курсор не двигается', () => {
      const { row, editor } = createRowFake();
      editor.innerText = 'Bye';
      addNextWord(row, { keepFocus: true });
      assert.equal(selection.ranges.length, 0);
    });
  });
});

describe('initAddWordHint (Ctrl + клик по полю)', () => {
  function setup() {
    const played = [];
    initAddWordHint({ sound: { play: (effect) => played.push(effect) } });
    const fake = createRowFake();
    const click = (target, ctrlKey = true) => panel.dispatch('click', { ctrlKey, target });
    return { ...fake, played, click };
  }

  test('добавляет слово, ставит курсор в конец поля и играет звук подсказки', () => {
    const { editor, played, click } = setup();
    click(editor);
    assert.equal(editor.innerText, 'Hello');
    assert.deepEqual(played, [SOUND_EFFECTS.HINT]);
    assert.equal(selection.ranges.length, 1);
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
    click(outsideTarget);
    assert.equal(editor.innerText, '');
    assert.deepEqual(played, []);
  });

  test('без переданного звука работает молча', () => {
    initAddWordHint();
    const { editor } = createRowFake();
    assert.doesNotThrow(() => panel.dispatch('click', { ctrlKey: true, target: editor }));
    assert.equal(editor.innerText, 'Hello');
  });
});
