import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DEFAULT_USER_FONT } from '../../src/config/constants.js';
import { addSavedFont, pickSelectedFontUrl, sanitizeSavedFonts } from '../../src/core/fonts.js';

const ROBOTO = { name: 'Roboto', url: 'https://fonts.googleapis.com/css2?family=Roboto' };
const LORA = { name: 'Lora', url: 'https://fonts.googleapis.com/css2?family=Lora' };

test('sanitizeSavedFonts: пустое или испорченное хранилище — шрифт по умолчанию', () => {
  for (const raw of [undefined, null, 'x', {}, [], [null, 1, {}]]) {
    assert.deepEqual(sanitizeSavedFonts(raw), [DEFAULT_USER_FONT]);
  }
});

test('sanitizeSavedFonts: неподходящие записи отбрасываются, остальные сохраняются', () => {
  const raw = [
    LORA,
    { name: 'Evil', url: 'https://evil.example/x.css' },
    { url: LORA.url },
    ROBOTO,
  ];
  assert.deepEqual(sanitizeSavedFonts(raw), [LORA, ROBOTO]);
});

test('sanitizeSavedFonts: возвращает копию шрифта по умолчанию, а не сам замороженный объект', () => {
  const [font] = sanitizeSavedFonts(undefined);
  assert.notEqual(font, DEFAULT_USER_FONT);
});

test('addSavedFont: новый шрифт добавляется в конец, повтор по ссылке — нет', () => {
  const list = [ROBOTO];
  assert.deepEqual(addSavedFont(list, LORA), [ROBOTO, LORA]);
  assert.equal(addSavedFont(list, { name: 'Другое имя', url: ROBOTO.url }), list);
  assert.deepEqual(list, [ROBOTO], 'исходный список не меняется');
});

test('pickSelectedFontUrl: последняя ссылка из списка, иначе первая', () => {
  const fonts = [ROBOTO, LORA];
  assert.equal(pickSelectedFontUrl(fonts, LORA.url), LORA.url);
  assert.equal(pickSelectedFontUrl(fonts, 'https://nope'), ROBOTO.url);
  assert.equal(pickSelectedFontUrl(fonts, undefined), ROBOTO.url);
  assert.equal(pickSelectedFontUrl(fonts, 42), ROBOTO.url);
});
