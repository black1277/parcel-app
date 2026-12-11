import assert from 'node:assert/strict';
import { beforeEach, describe, test } from 'node:test';
import { STORAGE_FIELDS } from '../../../../src/config/constants.js';
import { initVisibilitySettings } from '../../../../src/features/settings/visibility.js';
import { createEventTarget } from '../../../helpers/domFakes.js';
import { useGlobals } from '../../../helpers/globals.js';
import { createMemoryStorage } from '../../../helpers/storage.js';

/**
 * Опции панели настроек: «Заголовок», «Поиск», «Шрифты» и эффект исчезновения.
 * Начальную видимость поиска и шрифтов задаёт разметка (shell.js), поэтому здесь
 * при запуске скрывается только заголовок.
 */

const globals = useGlobals();
let dom;
let titles;
let titleQueries;

const checkbox = () => createEventTarget({ checked: false });

beforeEach(() => {
  titleQueries = [];
  titles = [{ style: {} }, { style: {} }, { style: {} }];
  dom = {
    fade: checkbox(),
    showTitle: checkbox(),
    showSearch: checkbox(),
    showFonts: checkbox(),
    search: { parentNode: { style: {} } },
    fontToggles: { style: {} },
  };
  globals.set({
    document: {
      getElementById: (id) => dom[id] ?? null,
      querySelectorAll: (selector) => {
        titleQueries.push(selector);
        return titles;
      },
    },
  });
});

function start(initialStorage = {}) {
  const storage = createMemoryStorage(initialStorage);
  return { storage, ...initVisibilitySettings(storage) };
}

/** Пользователь щёлкает по чекбоксу. */
const toggle = (element, checked) => element.dispatch('input', { target: { checked } });

describe('запуск', () => {
  test('по умолчанию все опции включены, а заголовки остаются на месте', () => {
    start();
    for (const name of ['fade', 'showTitle', 'showSearch', 'showFonts']) {
      assert.equal(dom[name].checked, true, name);
    }
    assert.ok(titles.every((title) => title.style.display === undefined));
  });

  test('сохранённые выключенные опции отражаются в чекбоксах', () => {
    start({
      [STORAGE_FIELDS.FADE]: false,
      [STORAGE_FIELDS.SHOW_SEARCH]: false,
      [STORAGE_FIELDS.SHOW_FONTS]: false,
    });
    assert.equal(dom.fade.checked, false);
    assert.equal(dom.showSearch.checked, false);
    assert.equal(dom.showFonts.checked, false);
  });

  test('если заголовок был скрыт, он скрывается сразу', () => {
    start({ [STORAGE_FIELDS.SHOW_TITLE]: false });
    assert.equal(dom.showTitle.checked, false);
    assert.ok(titles.every((title) => title.style.display === 'none'));
  });

  test('заголовком считаются h3, ссылка на репозиторий и спойлер', () => {
    start();
    assert.deepEqual(titleQueries, ['h3.center, a.repo, div.spoiler']);
  });

  test('поиск и шрифты при запуске не трогаются: их видимость уже в разметке', () => {
    start({ [STORAGE_FIELDS.SHOW_SEARCH]: false, [STORAGE_FIELDS.SHOW_FONTS]: false });
    assert.deepEqual(dom.search.parentNode.style, {});
    assert.deepEqual(dom.fontToggles.style, {});
  });
});

describe('переключение опций', () => {
  test('«Заголовок»: блоки показываются и скрываются, выбор сохраняется', () => {
    const { storage } = start();
    toggle(dom.showTitle, false);
    assert.ok(titles.every((title) => title.style.display === 'none'));

    toggle(dom.showTitle, true);
    assert.ok(titles.every((title) => title.style.display === 'block'));
    assert.deepEqual(storage.writes, [
      [STORAGE_FIELDS.SHOW_TITLE, false],
      [STORAGE_FIELDS.SHOW_TITLE, true],
    ]);
  });

  test('«Поиск»: скрывается и показывается блок, в котором лежит поле поиска', () => {
    const { storage } = start();
    toggle(dom.showSearch, false);
    assert.equal(dom.search.parentNode.style.display, 'none');

    toggle(dom.showSearch, true);
    assert.equal(dom.search.parentNode.style.display, 'flex');
    assert.equal(storage.get(STORAGE_FIELDS.SHOW_SEARCH), true);
  });

  test('«Шрифты»: скрывается и показывается блок выбора шрифта', () => {
    const { storage } = start();
    toggle(dom.showFonts, false);
    assert.equal(dom.fontToggles.style.display, 'none');

    toggle(dom.showFonts, true);
    assert.equal(dom.fontToggles.style.display, 'flex');
    assert.equal(storage.get(STORAGE_FIELDS.SHOW_FONTS), true);
  });

  test('опции не влияют друг на друга', () => {
    start();
    toggle(dom.showSearch, false);
    assert.deepEqual(dom.fontToggles.style, {});
    assert.ok(titles.every((title) => title.style.display === undefined));
  });
});

describe('эффект исчезновения', () => {
  test('isFadeEnabled следит за чекбоксом: решение читается в момент вызова', () => {
    const { isFadeEnabled } = start();
    assert.equal(isFadeEnabled(), true);

    dom.fade.checked = false;
    assert.equal(isFadeEnabled(), false);
  });

  test('выбор сохраняется, а сохранённое выключенное значение учитывается при запуске', () => {
    const { storage } = start();
    toggle(dom.fade, false);
    assert.deepEqual(storage.writes, [[STORAGE_FIELDS.FADE, false]]);

    const restarted = start({ [STORAGE_FIELDS.FADE]: false });
    assert.equal(restarted.isFadeEnabled(), false);
  });
});
