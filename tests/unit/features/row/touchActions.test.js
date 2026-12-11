import assert from 'node:assert/strict';
import { beforeEach, describe, test } from 'node:test';
import { ROW_EVENTS, TOUCH_MEDIA_QUERY } from '../../../../src/config/constants.js';
import { SOUND_EFFECTS } from '../../../../src/config/sounds.js';
import { initTouchActions } from '../../../../src/features/row/touchActions.js';
import { createEventTarget, createPanel, createRowFake } from '../../../helpers/domFakes.js';
import { useGlobals } from '../../../helpers/globals.js';
import { createSoundSpy } from '../../../helpers/spies.js';

/**
 * Кнопка у поля ответа на сенсорных устройствах — замена Ctrl + клик:
 * 🔊 у правильного ответа, + у пустого поля или верного начала ответа.
 * Строки — имитации DOM (createRowFake), к которым добавлено место для кнопки.
 */

const globals = useGlobals();
let panel;
let rows;
let query;
let requestedQuery;
let spoken;

/** Строка, у которой можно вставлять и удалять кнопку действия. */
function createTouchRow(answer = 'Hi') {
  const fake = createRowFake(answer);
  const { row } = fake;
  let current = null;
  const wrap = {
    append(button) {
      current = button;
      button.closest = (selector) => (selector === '.row-action' ? button : row);
      button.remove = () => {
        current = null;
      };
    },
  };
  const defaultQuery = row.querySelector;
  row.querySelector = (selector) => {
    if (selector === '.row-action') return current;
    if (selector === '.editor-wrap') return wrap;
    return defaultQuery(selector);
  };
  // как в браузере: событие строки всплывает до панели
  row.dispatchEvent = (event) => panel.dispatch(event.type, { target: row });
  rows.push(row);
  return { ...fake, button: () => current };
}

function fakeButton() {
  const button = {
    dataset: {},
    attributes: {},
    className: '',
    title: '',
    textContent: '',
    type: '',
    classList: { add() {} }, // кнопку help создаёт validateRow для неверного ответа
  };
  button.setAttribute = (name, value) => {
    button.attributes[name] = value;
  };
  return button;
}

beforeEach(() => {
  rows = [];
  spoken = [];
  requestedQuery = null;
  panel = createPanel();
  panel.querySelectorAll = () => rows;
  query = createEventTarget({ matches: true });
  globals.set({
    document: {
      getElementById: (id) => (id === 'panel' ? panel : null),
      createElement: () => fakeButton(),
      createRange() {
        return { selectNodeContents() {}, collapse() {} };
      },
    },
    window: {
      matchMedia: (text) => {
        requestedQuery = text;
        return query;
      },
      getSelection: () => ({ removeAllRanges() {}, addRange() {} }),
    },
  });
});

function start({ speakSupported = true, sound } = {}) {
  const speaker = { isSupported: speakSupported, speak: (editor) => spoken.push(editor) };
  initTouchActions({ speaker, sound });
  return speaker;
}

const ACTION_SPEAK = { label: '🔊', action: 'speak' };
const ACTION_ADD = { label: '+', action: 'add' };

/** Что показано у строки: { label, action } или null. */
const shown = (row) =>
  row.button() && { label: row.button().textContent, action: row.button().dataset.action };

/** Поле стало правильным: так его раскрашивает validateRow. */
const makeDone = (row) => {
  row.editor.innerText = 'Hi';
  row.editor.classList.add('done');
};

describe('какая кнопка показывается', () => {
  test('пустое поле — «+», правильный ответ — «🔊», неверный текст — без кнопки', () => {
    const empty = createTouchRow();
    const done = createTouchRow();
    const wrong = createTouchRow();
    makeDone(done);
    wrong.editor.innerText = 'Bye';
    start();

    assert.deepEqual(shown(empty), ACTION_ADD);
    assert.deepEqual(shown(done), ACTION_SPEAK);
    assert.equal(shown(wrong), null);
  });

  test('верное начало ответа тоже даёт «+»', () => {
    const row = createTouchRow('Hello big world');
    row.editor.innerText = 'hello';
    start();
    assert.deepEqual(shown(row), ACTION_ADD);
  });

  test('если озвучивание не поддерживается, у правильного ответа кнопки нет', () => {
    const done = createTouchRow();
    makeDone(done);
    start({ speakSupported: false });
    assert.equal(shown(done), null);
  });

  test('у кнопки есть подпись для экранных дикторов', () => {
    const row = createTouchRow();
    start();
    assert.equal(row.button().attributes['aria-label'], 'Добавить следующее слово');
    assert.equal(row.button().title, 'Добавить следующее слово');
    assert.equal(row.button().className, 'row-action');
  });
});

describe('устройство без касаний', () => {
  test('кнопок нет, панель не помечена; медиазапрос — «нет наведения, грубый указатель»', () => {
    query.matches = false;
    const row = createTouchRow();
    start();

    assert.equal(requestedQuery, TOUCH_MEDIA_QUERY);
    assert.equal(shown(row), null);
    assert.equal(panel.classList.contains('touch-actions'), false);
  });

  test('на сенсорном устройстве панель помечается классом touch-actions', () => {
    start();
    assert.equal(panel.classList.contains('touch-actions'), true);
  });
});

describe('когда кнопки пересчитываются', () => {
  test('после отрисовки новых строк (смена страницы)', () => {
    start();
    const added = createTouchRow(); // строка появилась уже после запуска
    assert.equal(shown(added), null);

    panel.dispatch(ROW_EVENTS.RENDERED);
    assert.deepEqual(shown(added), ACTION_ADD);
  });

  test('после проверки ответа — только у проверенной строки', () => {
    const first = createTouchRow();
    const second = createTouchRow();
    start();

    first.editor.innerText = 'Bye'; // стало неверно
    second.editor.innerText = 'Bye';
    panel.dispatch(ROW_EVENTS.VALIDATED, { target: first.row });

    assert.equal(shown(first), null);
    assert.deepEqual(shown(second), ACTION_ADD, 'вторая строка не пересчитывалась');
  });

  test('когда меняется тип устройства (мышь подключили или отключили)', () => {
    query.matches = false;
    const row = createTouchRow();
    start();
    assert.equal(shown(row), null);

    query.matches = true;
    query.dispatch('change');
    assert.deepEqual(shown(row), ACTION_ADD);
    assert.equal(panel.classList.contains('touch-actions'), true);

    query.matches = false;
    query.dispatch('change');
    assert.equal(shown(row), null);
    assert.equal(panel.classList.contains('touch-actions'), false);
  });

  test('повторный пересчёт не создаёт вторую кнопку', () => {
    const row = createTouchRow();
    start();
    const first = row.button();
    panel.dispatch(ROW_EVENTS.RENDERED);
    assert.equal(row.button(), first);
  });
});

describe('нажатие на кнопку', () => {
  test('«+» добавляет слово, играет звук подсказки; полный ответ превращает кнопку в «🔊»', () => {
    const { sound, played } = createSoundSpy();
    const row = createTouchRow('Hi');
    start({ sound });

    panel.dispatch('click', { target: row.button() });

    assert.equal(row.editor.innerText, 'Hi');
    assert.deepEqual(played, [SOUND_EFFECTS.HINT]);
    assert.ok(row.editor.classList.contains('done'));
    assert.deepEqual(shown(row), ACTION_SPEAK, 'кнопка обновилась после проверки');
  });

  test('«+» по частичному ответу оставляет кнопку «+»', () => {
    const row = createTouchRow('Hello big world');
    start();

    panel.dispatch('click', { target: row.button() });
    assert.equal(row.editor.innerText, 'Hello');
    assert.deepEqual(shown(row), ACTION_ADD);
  });

  test('«🔊» озвучивает ответ из поля', () => {
    const row = createTouchRow();
    makeDone(row);
    start();

    panel.dispatch('click', { target: row.button() });
    assert.deepEqual(spoken, [row.editor]);
  });

  test('клик не по кнопке действия игнорируется', () => {
    const row = createTouchRow();
    start();
    panel.dispatch('click', { target: { closest: () => null } });

    assert.equal(row.editor.innerText, '');
    assert.deepEqual(spoken, []);
  });

  test('без переданного звука «+» работает молча', () => {
    const row = createTouchRow();
    start();
    assert.doesNotThrow(() => panel.dispatch('click', { target: row.button() }));
    assert.equal(row.editor.innerText, 'Hi');
  });
});
