import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isAnswerCorrect } from '../../../src/core/answerChecker.js';
import { buildRows, countEntries } from '../../../src/core/rows.js';

const entry = { rus: 'Привет', eng: 'Hello', regEng: '/hello|hi/gm', regRus: '' };

test('русский показывается — ответ английский, шаблон regEng', () => {
  const [row] = buildRows([entry], 'rus');
  assert.equal(row.prompt, 'Привет');
  assert.equal(row.answer, 'Hello');
  assert.equal(row.pattern, '/hello|hi/gm');
  assert.equal(row.pageNumber, undefined);

  // шаблон из строки реально работает при проверке ответа
  const check = (input) => isAnswerCorrect({ input, answer: row.answer, pattern: row.pattern });
  assert.ok(check('hello'));
  assert.ok(check('hi'));
  assert.ok(!check('hey'));
});

test('английский показывается — ответ русский, пустой шаблон превращается в null', () => {
  const [row] = buildRows([entry], 'eng');
  assert.equal(row.prompt, 'Hello');
  assert.equal(row.answer, 'Привет');
  assert.equal(row.pattern, null);
});

test('countEntries', () => {
  assert.equal(countEntries([[1, 2], [3]]), 3);
});
