import assert from 'node:assert/strict';
import { beforeEach, describe, test } from 'node:test';
import { LANGS, SPEECH } from '../../../../src/config/constants.js';
import { createAnswerSpeaker, initSpeakAnswer } from '../../../../src/features/row/speakAnswer.js';
import { createPanel, createRowFake, outsideTarget } from '../../../helpers/domFakes.js';
import { useGlobals } from '../../../helpers/globals.js';

/** Озвучивание правильного ответа: язык речи — язык ответа, а не показанного предложения. */

const globals = useGlobals();

/** Поддельный сервис речи: запоминает, что и с какими настройками просили произнести. */
function createSpeech({ isSupported = true } = {}) {
  const spoken = [];
  return { isSupported, speak: (text, settings) => spoken.push({ text, settings }), spoken };
}

describe('createAnswerSpeaker', () => {
  test('показаны русские предложения — ответ озвучивается по-английски', () => {
    const speech = createSpeech();
    const { editor } = createRowFake();
    editor.innerText = '  Hello world \n';

    createAnswerSpeaker({ lang: LANGS.RUS }, speech).speak(editor);
    assert.deepEqual(speech.spoken, [{ text: 'Hello world', settings: SPEECH[LANGS.ENG] }]);
  });

  test('показаны английские предложения — ответ озвучивается по-русски', () => {
    const speech = createSpeech();
    const { editor } = createRowFake();
    editor.innerText = 'Привет';

    createAnswerSpeaker({ lang: LANGS.ENG }, speech).speak(editor);
    assert.deepEqual(speech.spoken, [{ text: 'Привет', settings: SPEECH[LANGS.RUS] }]);
  });

  test('язык берётся из состояния в момент озвучивания, а не при создании', () => {
    const speech = createSpeech();
    const state = { lang: LANGS.RUS };
    const speaker = createAnswerSpeaker(state, speech);
    const { editor } = createRowFake();
    editor.innerText = 'Hi';

    state.lang = LANGS.ENG;
    speaker.speak(editor);
    assert.equal(speech.spoken[0].settings, SPEECH[LANGS.RUS]);
  });

  test('поддержка речи берётся у сервиса', () => {
    assert.equal(createAnswerSpeaker({ lang: LANGS.RUS }, createSpeech()).isSupported, true);
    assert.equal(
      createAnswerSpeaker({ lang: LANGS.RUS }, createSpeech({ isSupported: false })).isSupported,
      false,
    );
  });
});

describe('initSpeakAnswer (Ctrl + клик по зелёному полю)', () => {
  let panel;
  let spoken;
  const speaker = { isSupported: true, speak: (editor) => spoken.push(editor) };

  beforeEach(() => {
    panel = createPanel();
    spoken = [];
    globals.set({ document: { getElementById: (id) => (id === 'panel' ? panel : null) } });
  });

  const click = (target, ctrlKey = true) => panel.dispatch('click', { ctrlKey, target });

  test('озвучивает правильный ответ', () => {
    initSpeakAnswer(speaker);
    const { editor } = createRowFake();
    editor.classList.add('done');

    click(editor);
    assert.deepEqual(spoken, [editor]);
  });

  test('неправильное и пустое поля не озвучиваются (там Ctrl + клик добавляет слово)', () => {
    initSpeakAnswer(speaker);
    const { editor } = createRowFake();

    click(editor);
    editor.classList.add('err');
    click(editor);
    assert.deepEqual(spoken, []);
  });

  test('клик без Ctrl и клик вне поля игнорируются', () => {
    initSpeakAnswer(speaker);
    const { editor } = createRowFake();
    editor.classList.add('done');

    click(editor, false);
    click(outsideTarget);
    assert.deepEqual(spoken, []);
  });

  test('если браузер не умеет говорить, обработчик не навешивается', () => {
    initSpeakAnswer({ ...speaker, isSupported: false });
    assert.equal(panel.handlers.click, undefined);
  });
});
