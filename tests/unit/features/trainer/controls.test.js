import assert from 'node:assert/strict';
import { beforeEach, describe, test } from 'node:test';
import { SOUND_EFFECTS } from '../../../../src/config/sounds.js';
import { bindTrainerControls } from '../../../../src/features/trainer/controls.js';
import {
  createEventTarget,
  createPanel,
  createRowFake,
  fakeCreateElement,
} from '../../../helpers/domFakes.js';
import { useGlobals } from '../../../helpers/globals.js';
import { createEvent, createSoundSpy, createTrainerSpy } from '../../../helpers/spies.js';

/** Связка элементов страницы с контроллером: каждый элемент вызывает свой метод тренажёра. */

const globals = useGlobals();
let dom;
let trainer;
let calls;

beforeEach(() => {
  const ids = ['langToggles', 'mix', 'sound', 'fontToggles', 'show', 'links'];
  dom = Object.fromEntries(ids.map((id) => [id, createEventTarget()]));
  dom.panel = createPanel();
  dom.searchButton = createEventTarget();
  ({ trainer, calls } = createTrainerSpy());
  globals.set({
    document: {
      getElementById: (id) => dom[id] ?? null,
      querySelector: (selector) => (selector === 'button.go' ? dom.searchButton : null),
      createElement: fakeCreateElement,
    },
  });
});

describe('переключатели и кнопки', () => {
  beforeEach(() => bindTrainerControls(trainer));

  test('язык: значение выбранного переключателя уходит в setLang', () => {
    dom.langToggles.dispatch('change', { target: { value: 'eng' } });
    assert.deepEqual(calls, [['setLang', 'eng']]);
  });

  test('«перемешать» и «звук»: уходит новое состояние флажка', () => {
    dom.mix.dispatch('change', { target: { checked: true } });
    dom.sound.dispatch('change', { target: { checked: false } });
    assert.deepEqual(calls, [['setMix', true], ['setSound', false]]);
  });

  test('шрифт: реагирует только на радиокнопки шрифтов', () => {
    dom.fontToggles.dispatch('change', { target: { name: 'fonts', value: 'lora' } });
    dom.fontToggles.dispatch('change', { target: { name: 'other', value: 'x' } });
    assert.deepEqual(calls, [['setFont', 'lora']]);
  });

  test('кнопка поиска запускает поиск по тексту из поля (без аргументов)', () => {
    dom.searchButton.dispatch('click');
    assert.deepEqual(calls, [['search']]);
  });

  test('«показать все ответы»', () => {
    dom.show.dispatch('click');
    assert.deepEqual(calls, [['revealAll']]);
  });
});

describe('ссылки на страницы', () => {
  beforeEach(() => bindTrainerControls(trainer));

  test('клик по ссылке открывает страницу без перехода по адресу', () => {
    const link = { dataset: { page: '7' } };
    const event = createEvent({ target: { closest: (selector) => (selector === 'a.link-page' ? link : null) } });
    dom.links.dispatch('click', event);

    assert.deepEqual(calls, [['goToPage', 7]]);
    assert.equal(event.defaultPrevented, true);
  });

  test('клик мимо ссылок (например, по «…») игнорируется', () => {
    const event = createEvent({ target: { closest: () => null } });
    dom.links.dispatch('click', event);

    assert.deepEqual(calls, []);
    assert.equal(event.defaultPrevented, false);
  });
});

describe('строки на панели', () => {
  test('обработчики строк навешиваются на панель', () => {
    bindTrainerControls(trainer);
    assert.deepEqual(Object.keys(dom.panel.handlers).sort(), [
      'click',
      'dblclick',
      'focusout',
      'input',
      'mouseover',
    ]);
  });

  test('звуки строк идут через переданный проигрыватель', () => {
    const { sound, played } = createSoundSpy();
    bindTrainerControls(trainer, { sound });
    const { prompt } = createRowFake();

    dom.panel.dispatch('dblclick', { target: prompt });
    assert.deepEqual(played, [SOUND_EFFECTS.DOUBLE_CLICK]);
  });

  test('без проигрывателя те же действия работают молча', () => {
    bindTrainerControls(trainer);
    const { prompt, editor } = createRowFake();

    assert.doesNotThrow(() => dom.panel.dispatch('dblclick', { target: prompt }));
    assert.equal(editor.innerText, 'Hello big world');
  });
});
