import assert from 'node:assert/strict';
import { test } from 'node:test';
import { normalizeApostrophes, normalizeInput, splitByMatch } from '../../../src/core/text.js';

test('normalizeInput: убирает крайние пробелы и приводит к нижнему регистру', () => {
  assert.equal(normalizeInput('  Hello World  '), 'hello world');
});

test('normalizeInput: приравнивает все виды апострофов', () => {
  assert.equal(normalizeInput("Don`t"), normalizeInput("don't"));
  assert.equal(normalizeInput("don’t"), normalizeInput("don't"));
});

test('normalizeInput: любые последовательности пробельных символов становятся одним пробелом', () => {
  assert.equal(normalizeInput('a   b\t\tc\n\nd'), 'a b c d');
  // contenteditable подставляет неразрывные пробелы при наборе нескольких пробелов подряд
  assert.equal(normalizeInput('a\u00a0\u00a0b'), 'a b');
});

test('normalizeInput: кириллица и пустые значения', () => {
  assert.equal(normalizeInput('  ПРИВЕТ   Мир '), 'привет мир');
  assert.equal(normalizeInput(''), '');
  assert.equal(normalizeInput(' \n\t '), '');
});

test('splitByMatch: совпадения без учёта регистра выделяются, остальное — обычные фрагменты', () => {
  assert.deepEqual(splitByMatch('Hello hello World', 'LLO'), [
    { text: 'He', match: false },
    { text: 'llo', match: true },
    { text: ' he', match: false },
    { text: 'llo', match: true },
    { text: ' World', match: false },
  ]);
});

test('splitByMatch: пустой запрос и отсутствие совпадений дают один обычный фрагмент', () => {
  assert.deepEqual(splitByMatch('abc', ''), [{ text: 'abc', match: false }]);
  assert.deepEqual(splitByMatch('abc', 'x'), [{ text: 'abc', match: false }]);
});

test('normalizeApostrophes: все виды апострофов приводятся к одному', () => {
  assert.equal(normalizeApostrophes('don’t ʼ \' ´'), 'don`t ` ` `');
});
