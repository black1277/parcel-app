import assert from 'node:assert/strict';
import { beforeEach, describe, test } from 'node:test';
import { SOUND_EFFECTS } from '../../../../src/config/sounds.js';
import { addNextWord } from '../../../../src/features/row/addWordHint.js';
import { isHinted, revealAnswer } from '../../../../src/features/row/answerRow.js';
import { bindRowInteractions } from '../../../../src/features/row/rowInteractions.js';
import {
  createPanel,
  createRowFake,
  fakeCreateElement,
  outsideTarget,
} from '../../../helpers/domFakes.js';
import { useGlobals } from '../../../helpers/globals.js';

/**
 * Обработчики строк на панели: ввод ответа и звук «сам набрал правильно», двойной клик,
 * уход фокуса, наведение и клик по help. Строка и панель — лёгкие имитации DOM
 * (jsdom в проекте нет, а проверяется только логика).
 */

const ANSWER = 'Hello big world';
const globals = useGlobals();

// validateRow создаёт кнопку help, а help-клик — подчёркивание: нужен document.createElement
beforeEach(() => globals.set({ document: { createElement: fakeCreateElement } }));

/** Панель с обработчиками строк и журналом звуков. */
function setup({ answer = ANSWER, panel: panelOptions } = {}) {
  const panel = createPanel(panelOptions);
  const sounds = [];
  bindRowInteractions(panel, { onSound: (effect) => sounds.push(effect) });
  return { panel, sounds, ...createRowFake(answer) };
}

/** Пользователь печатает: текст поля меняется, браузер присылает input. */
const type = (panel, editor, text) => {
  editor.innerText = text;
  panel.dispatch('input', { target: editor });
};

/** Событие click, запоминающее, что его остановили. */
const clickOn = (target) => ({
  target,
  stopped: false,
  stopPropagation() {
    this.stopped = true;
  },
});

describe('ввод ответа и звук', () => {
  test('правильный ответ, набранный самим пользователем, даёт звук — один раз', () => {
    const { panel, editor, sounds } = setup();

    type(panel, editor, 'Hel');
    type(panel, editor, 'Hello big');
    assert.equal(sounds.length, 0, 'пока ответ неполный — тишина');

    type(panel, editor, 'hello big world');
    assert.ok(editor.classList.contains('done'));
    assert.deepEqual(sounds, [SOUND_EFFECTS.CORRECT]);

    type(panel, editor, 'hello big world '); // ещё символ (пробел) — всё ещё верно
    assert.equal(sounds.length, 1, 'пока ответ остаётся верным, звук не повторяется');
  });

  test('неверный ответ звука не даёт', () => {
    const { panel, editor, sounds } = setup();
    type(panel, editor, 'hello small world');
    assert.equal(sounds.length, 0);
    assert.ok(editor.classList.contains('err'));
  });

  test('исправил ошибку и ответ снова верный — звук играет снова', () => {
    const { panel, editor, sounds } = setup({ answer: 'Yes' });
    type(panel, editor, 'yes');
    type(panel, editor, 'yess');
    type(panel, editor, 'yes');
    assert.equal(sounds.length, 2);
  });

  test('«показать ответ»: ответ подставлен, звука нет, даже если потом перебить его самому', () => {
    const { panel, row, editor, sounds } = setup();
    revealAnswer(row);
    assert.ok(editor.classList.contains('done'));
    assert.ok(isHinted(row));
    assert.equal(sounds.length, 0, 'подстановка не вызывает input');

    type(panel, editor, 'hello');
    type(panel, editor, 'hello big world');
    assert.equal(sounds.length, 0, 'подсказка уже использована');
  });

  test('подсказка «+ слово»: дописанный вручную остаток самостоятельным ответом не считается', () => {
    const { panel, row, editor, sounds } = setup();

    assert.equal(addNextWord(row, { keepFocus: false }), true);
    assert.equal(editor.innerText, 'Hello');
    assert.ok(isHinted(row));

    type(panel, editor, 'Hello big world');
    assert.ok(editor.classList.contains('done'));
    assert.equal(sounds.length, 0);
  });
});

describe('двойной клик по предложению', () => {
  test('подставляет правильный ответ, сохраняет прежний текст в подсказке и играет звук', () => {
    const { panel, row, editor, prompt, sounds } = setup();
    editor.innerText = 'my try';
    panel.dispatch('dblclick', { target: prompt });

    assert.equal(editor.innerText, ANSWER);
    assert.equal(editor.title, 'my try');
    assert.ok(editor.classList.contains('done'), 'поле стало правильным');
    assert.equal(isHinted(row), true);
    assert.deepEqual(sounds, [SOUND_EFFECTS.DOUBLE_CLICK]);
  });

  test('двойной клик вне предложения игнорируется', () => {
    const { panel, editor, sounds } = setup();
    panel.dispatch('dblclick', { target: outsideTarget });

    assert.equal(editor.innerText, '');
    assert.deepEqual(sounds, []);
  });

  test('предложение вне панели игнорируется', () => {
    const { panel, editor, prompt, sounds } = setup({ panel: { contains: false } });
    panel.dispatch('dblclick', { target: prompt });

    assert.equal(editor.innerText, '');
    assert.deepEqual(sounds, []);
  });
});

describe('уход фокуса из поля', () => {
  test('проверяет ответ (например, после вставки текста), звук правильного ответа не играет', () => {
    const { panel, editor, sounds } = setup();
    editor.innerText = ANSWER;
    panel.dispatch('focusout', { target: editor });

    assert.ok(editor.classList.contains('done'));
    assert.deepEqual(sounds, []);
  });

  test('неверный ответ помечается как ошибка', () => {
    const { panel, editor } = setup();
    editor.innerText = 'Bye';
    panel.dispatch('focusout', { target: editor });

    assert.ok(editor.classList.contains('err'));
    assert.ok(!editor.classList.contains('done'));
  });

  test('уход фокуса с других элементов игнорируется', () => {
    const { panel, editor } = setup();
    editor.innerText = ANSWER;
    panel.dispatch('focusout', { target: outsideTarget });

    assert.ok(!editor.classList.contains('done'));
  });
});

describe('наведение на help', () => {
  test('убирает фокус из поля, чтобы подсветка не конфликтовала с курсором', () => {
    const { panel, editor, helpButton } = setup();
    panel.dispatch('mouseover', { target: helpButton });
    assert.equal(editor.blurred, 1);
  });

  test('наведение на другие элементы ничего не делает', () => {
    const { panel, editor } = setup();
    panel.dispatch('mouseover', { target: outsideTarget });
    assert.equal(editor.blurred, 0);
  });
});

describe('клик по help', () => {
  test('подчёркивает совпадающее начало ответа, остальной текст оставляет как есть', () => {
    const { panel, editor, helpButton, sounds } = setup();
    editor.innerText = 'HELLO  bxg';
    panel.dispatch('click', clickOn(helpButton));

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
    const event = clickOn(helpButton);
    panel.dispatch('click', event);
    assert.equal(event.stopped, true);
  });

  test('первая буква каждого предложения в подчёркнутой части — заглавная', () => {
    const { panel, row, editor, helpButton } = setup();
    row.dataset.lang = 'Yes! ok? fine. go home';
    editor.innerText = 'yes! ok? fine. go hxme';
    panel.dispatch('click', clickOn(helpButton));

    assert.equal(editor.replaced[0].textContent, 'Yes! Ok? Fine. Go h');
  });

  test('если ничего не совпало, подчёркнутая часть пустая, весь текст остаётся как есть', () => {
    const { panel, editor, helpButton } = setup();
    editor.innerText = 'Bye now';
    panel.dispatch('click', clickOn(helpButton));

    const [matched, rest] = editor.replaced;
    assert.equal(matched.textContent, '');
    assert.equal(rest, 'bye now');
  });

  test('полностью верное начало подчёркивается целиком', () => {
    const { panel, editor, helpButton } = setup();
    editor.innerText = 'hello big';
    panel.dispatch('click', clickOn(helpButton));

    const [matched, rest] = editor.replaced;
    assert.equal(matched.textContent, 'Hello big');
    assert.equal(rest, '');
  });

  test('клик вне кнопки help игнорируется и не останавливается', () => {
    const { panel, editor, sounds } = setup();
    editor.innerText = 'Hello';
    const event = clickOn(outsideTarget);
    panel.dispatch('click', event);

    assert.equal(event.stopped, false);
    assert.equal(editor.replaced, null);
    assert.deepEqual(sounds, []);
  });

  test('кнопка help вне панели игнорируется', () => {
    const { panel, editor, helpButton, sounds } = setup({ panel: { contains: false } });
    editor.innerText = 'Hello';
    const event = clickOn(helpButton);
    panel.dispatch('click', event);

    assert.equal(event.stopped, false);
    assert.equal(editor.replaced, null);
    assert.deepEqual(sounds, []);
  });

  test('если в строке нет поля ответа, ничего не происходит', () => {
    const { panel, row, helpButton, sounds } = setup();
    row.querySelector = () => null;
    assert.doesNotThrow(() => panel.dispatch('click', clickOn(helpButton)));
    assert.deepEqual(sounds, []);
  });
});

describe('без обработчика звука', () => {
  test('ввод, двойной клик и help работают молча', () => {
    const panel = createPanel();
    bindRowInteractions(panel);
    const { row, editor, prompt, helpButton } = createRowFake('Hi');

    assert.doesNotThrow(() => {
      editor.innerText = 'hi';
      panel.dispatch('input', { target: editor });
    });
    assert.ok(editor.classList.contains('done'));
    assert.equal(isHinted(row), false);

    assert.doesNotThrow(() => panel.dispatch('dblclick', { target: prompt }));
    editor.innerText = 'h';
    assert.doesNotThrow(() => panel.dispatch('click', clickOn(helpButton)));
    assert.equal(editor.replaced[0].textContent, 'H');
  });
});
