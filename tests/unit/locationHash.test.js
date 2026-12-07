import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseLocationHash } from '../../src/core/locationHash.js';

test('ссылка на поиск: запрос и направление перевода', () => {
  assert.deepEqual(parseLocationHash('#search=list&lang=eng'), {
    type: 'search',
    query: 'list',
    lang: 'eng',
  });
  assert.deepEqual(parseLocationHash('#search=%D0%BF%D1%80%D0%B8%D0%B2%D0%B5%D1%82&lang=rus'), {
    type: 'search',
    query: 'привет',
    lang: 'rus',
  });
});

test('запрос: пробелы по краям убираются, «+» и %20 раскодируются', () => {
  assert.equal(parseLocationHash('#search=%20a+b%20&lang=eng').query, 'a b');
});

test('направление перевода: по умолчанию и при мусоре — rus', () => {
  assert.equal(parseLocationHash('#search=list').lang, 'rus');
  assert.equal(parseLocationHash('#search=list&lang=xyz').lang, 'rus');
  assert.equal(parseLocationHash('#search=list&lang=ENG').lang, 'rus');
});

test('ссылка на страницу', () => {
  assert.deepEqual(parseLocationHash('#1'), { type: 'page', page: 1 });
  assert.deepEqual(parseLocationHash('#25'), { type: 'page', page: 25 });
});

test('всё остальное — null (приложение откроет сохранённую страницу)', () => {
  for (const hash of [
    '',
    '#',
    '#0',
    '#abc',
    '#-3',
    '#1.5',
    '#3x',
    '#search=',
    '#search=%20',
    '#about',
  ]) {
    assert.equal(parseLocationHash(hash), null, JSON.stringify(hash));
  }
});
