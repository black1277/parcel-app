import assert from 'node:assert/strict';
import { beforeEach, describe, test } from 'node:test';
import { bindHotkeys } from '../../../../src/features/navigation/hotkeys.js';
import { useGlobals } from '../../../helpers/globals.js';
import { createEvent, createTrainerSpy } from '../../../helpers/spies.js';

/** Горячие клавиши: страницы по Ctrl+Alt, поиск (Enter / Escape) и переключатели пробелом. */

const globals = useGlobals();
let listeners;
let searchBox;
let blurred;
let trainer;
let calls;

beforeEach(() => {
  listeners = [];
  blurred = 0;
  searchBox = { value: 'запрос' };
  ({ trainer, calls } = createTrainerSpy());
  globals.set({
    document: {
      addEventListener: (type, handler, capture) => listeners.push({ type, handler, capture }),
      getElementById: (id) => (id === 'search' ? searchBox : null),
      activeElement: {
        blur: () => {
          blurred += 1;
        },
      },
    },
  });
  bindHotkeys(trainer);
});

/** Нажатие клавиши: возвращает событие, чтобы проверить preventDefault. */
function press(props) {
  const event = createEvent({ key: '', code: '', ctrlKey: false, altKey: false, target: {}, ...props });
  listeners[0].handler(event);
  return event;
}

/** Подпись переключателя с атрибутом for. */
function labelFor(id) {
  const label = {
    clicks: 0,
    getAttribute: (name) => (name === 'for' ? id : null),
    click: () => {
      label.clicks += 1;
    },
  };
  return label;
}

test('слушает keydown на всём документе в фазе перехвата', () => {
  assert.equal(listeners.length, 1);
  assert.equal(listeners[0].type, 'keydown');
  assert.equal(listeners[0].capture, true);
});

describe('Ctrl + Alt: страницы', () => {
  test('стрелки листают страницы', () => {
    press({ ctrlKey: true, altKey: true, key: 'ArrowLeft' });
    press({ ctrlKey: true, altKey: true, key: 'ArrowRight' });
    assert.deepEqual(calls, [['goToPreviousPage'], ['goToNextPage']]);
  });

  test('пробел открывает случайную страницу и не «нажимает» кнопку, на которой стоит фокус', () => {
    const event = press({ ctrlKey: true, altKey: true, key: ' ', code: 'Space' });

    assert.deepEqual(calls, [['goToRandomPage']]);
    assert.equal(event.defaultPrevented, true);
    assert.equal(event.immediatePropagationStopped, true);
    assert.equal(blurred, 1, 'фокус снят с активного элемента');
  });

  test('другие клавиши с Ctrl + Alt ничего не делают', () => {
    const event = press({ ctrlKey: true, altKey: true, key: 'a', code: 'KeyA' });
    assert.deepEqual(calls, []);
    assert.equal(event.defaultPrevented, false);
  });

  test('стрелки без Alt или без Ctrl не листают', () => {
    press({ ctrlKey: true, key: 'ArrowRight' });
    press({ altKey: true, key: 'ArrowRight' });
    press({ key: 'ArrowRight' });
    assert.deepEqual(calls, []);
  });

  test('в поле поиска Ctrl + Alt + стрелка тоже листает страницы, а не ищет', () => {
    press({ ctrlKey: true, altKey: true, key: 'ArrowRight', target: searchBox });
    assert.deepEqual(calls, [['goToNextPage']]);
  });
});

describe('поле поиска', () => {
  test('Enter запускает поиск', () => {
    press({ key: 'Enter', target: searchBox });
    assert.deepEqual(calls, [['search']]);
  });

  test('Escape очищает поле и выходит из поиска', () => {
    press({ key: 'Escape', target: searchBox });
    assert.equal(searchBox.value, '');
    assert.deepEqual(calls, [['exitSearch']]);
  });

  test('другие клавиши в поле поиска не трогают ни запрос, ни тренажёр', () => {
    press({ key: 'a', target: searchBox });
    assert.equal(searchBox.value, 'запрос');
    assert.deepEqual(calls, []);
  });

  test('Enter и Escape вне поля поиска ничего не делают', () => {
    press({ key: 'Enter' });
    press({ key: 'Escape' });
    assert.deepEqual(calls, []);
    assert.equal(searchBox.value, 'запрос');
  });
});

describe('переключатели с клавиатуры (Enter и пробел на подписях)', () => {
  test('подпись языка или шрифта «нажимается» и страница не прокручивается', () => {
    for (const [key, id] of [['Enter', 'eng'], [' ', 'rus'], [' ', 'lora'], [' ', 'mix'], ['Enter', 'firacode']]) {
      const label = labelFor(id);
      const event = press({ key, target: label });
      assert.equal(label.clicks, 1, `${key} на подписи ${id}`);
      assert.equal(event.defaultPrevented, true);
    }
  });

  test('подписи других элементов и другие клавиши игнорируются', () => {
    const mix = labelFor('mix');
    const eng = labelFor('eng');
    press({ key: 'b', target: mix });
    press({ key: 'a', target: eng });
    assert.equal(mix.clicks + eng.clicks, 0);
  });

  test('элементы без атрибута for (например, document) не мешают', () => {
    assert.doesNotThrow(() => press({ key: 'Enter', target: {} }));
    assert.deepEqual(calls, []);
  });
});
