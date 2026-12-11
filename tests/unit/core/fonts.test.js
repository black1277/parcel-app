import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { DEFAULT_USER_FONT } from '../../../src/config/constants.js';
import {
  addSavedFont,
  extractFontName,
  isValidGoogleFontUrl,
  pickSelectedFontUrl,
  sanitizeSavedFonts,
} from '../../../src/core/fonts.js';

const ROBOTO = { name: 'Roboto', url: 'https://fonts.googleapis.com/css2?family=Roboto' };
const LORA = { name: 'Lora', url: 'https://fonts.googleapis.com/css2?family=Lora' };

describe('isValidGoogleFontUrl', () => {
  test('принимает ссылки Google Fonts css2, в том числе с весами через @ и ;', () => {
    for (const url of [
      'https://fonts.googleapis.com/css2?family=Neucha',
      'https://fonts.googleapis.com/css2?family=Fira+Code&display=swap',
      'https://fonts.googleapis.com/css2?family=Roboto:wght@100;300;400;500;700;900&display=swap',
      'https://fonts.googleapis.com/css2?family=Open+Sans:ital,wght@0,300;0,400;0,700;1,400&display=swap',
    ]) {
      assert.ok(isValidGoogleFontUrl(url), url);
    }
  });

  test('отклоняет чужие домены, http и не строки', () => {
    for (const url of [
      'http://fonts.googleapis.com/css2?family=Neucha',
      'https://evil.example/css2?family=Neucha',
      '',
      null,
      undefined,
      42,
    ]) {
      assert.ok(!isValidGoogleFontUrl(url), String(url));
    }
  });
});

describe('extractFontName', () => {
  test('имя берётся из параметра family: пробелы вместо +, без весов', () => {
    assert.equal(
      extractFontName('https://fonts.googleapis.com/css2?family=Balsamiq+Sans:wght'),
      'Balsamiq Sans',
    );
    assert.equal(
      extractFontName('https://fonts.googleapis.com/css2?family=Roboto:wght@100;300;400&display=swap'),
      'Roboto',
    );
  });

  test('без параметра family возвращается запасное семейство', () => {
    assert.equal(extractFontName('https://fonts.googleapis.com/css2?display=swap'), 'sans-serif');
  });
});

describe('sanitizeSavedFonts', () => {
  test('пустое или испорченное хранилище — шрифт по умолчанию', () => {
    for (const raw of [undefined, null, 'x', {}, [], [null, 1, {}]]) {
      assert.deepEqual(sanitizeSavedFonts(raw), [DEFAULT_USER_FONT]);
    }
  });

  test('неподходящие записи отбрасываются, остальные сохраняются', () => {
    const raw = [LORA, { name: 'Evil', url: 'https://evil.example/x.css' }, { url: LORA.url }, ROBOTO];
    assert.deepEqual(sanitizeSavedFonts(raw), [LORA, ROBOTO]);
  });

  test('шрифт по умолчанию возвращается копией, а не замороженным объектом', () => {
    const [font] = sanitizeSavedFonts(undefined);
    assert.notEqual(font, DEFAULT_USER_FONT);
  });
});

describe('addSavedFont', () => {
  test('новый шрифт добавляется в конец, исходный список не меняется', () => {
    const list = [ROBOTO];
    assert.deepEqual(addSavedFont(list, LORA), [ROBOTO, LORA]);
    assert.deepEqual(list, [ROBOTO]);
  });

  test('шрифт с уже сохранённой ссылкой второй раз не добавляется', () => {
    const list = [ROBOTO];
    assert.equal(addSavedFont(list, { name: 'Другое имя', url: ROBOTO.url }), list);
  });
});

describe('pickSelectedFontUrl', () => {
  const fonts = [ROBOTO, LORA];

  test('последняя использованная ссылка, если она есть в списке', () => {
    assert.equal(pickSelectedFontUrl(fonts, LORA.url), LORA.url);
  });

  test('иначе первая в списке', () => {
    for (const last of ['https://nope', undefined, null, 42]) {
      assert.equal(pickSelectedFontUrl(fonts, last), ROBOTO.url, String(last));
    }
  });
});
