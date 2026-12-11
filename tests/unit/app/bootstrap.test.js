import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { THEMES } from '../../../src/config/constants.js';
import { countEntries } from '../../../src/core/rows.js';
import pages from '../../../src/data/index.js';
import { bootstrap } from '../../../src/app/bootstrap.js';
import { useAppDom } from '../../helpers/appDom.js';

/**
 * Сборка приложения целиком: настоящие модули (data, trainer, settings…), а DOM, window, history
 * и localStorage — заглушки (helpers/appDom.js). Проверяется то, что делает именно bootstrap:
 * вызвал ли он всё нужное. Подробности каждого модуля — в его собственных тестах.
 */

const env = useAppDom();

describe('первый запуск', () => {
  test('рисует каркас страницы и показывает, сколько всего выражений', () => {
    bootstrap();

    assert.match(env.nodes.main.innerHTML, /id="panel"/);
    assert.match(env.nodes.main.innerHTML, /id="search"/);
    assert.equal(
      env.nodes.entriesCount.textContent,
      `Всего выражений: ${countEntries(pages).toLocaleString('ru-RU')}`,
    );
  });

  test('открывает первую страницу: строки на панели и адрес #1', () => {
    bootstrap();

    assert.equal(env.renders.at(-1).length, pages[0].length);
    assert.deepEqual(env.historyCalls.at(-1), { kind: 'replace', state: { page: 1 }, url: '#1' });
  });

  test('сохранённая страница открывается вместо первой', () => {
    env.saveSettings({ page: 3 });
    bootstrap();

    assert.equal(env.renders.at(-1).length, pages[2].length);
    assert.equal(env.historyCalls.at(-1).url, '#3');
  });
});

describe('подключение модулей', () => {
  test('горячие клавиши: keydown на документе в фазе перехвата', () => {
    bootstrap();
    const keydown = env.documentListeners.filter(({ type }) => type === 'keydown');
    assert.ok(keydown.some(({ options }) => options === true));
  });

  test('кнопки браузера «назад/вперёд» и вставленные ссылки отслеживаются', () => {
    bootstrap();
    const types = env.listenerTypes(env.windowListeners);
    assert.ok(types.includes('hashchange'));
    assert.ok(types.includes('popstate'));
  });

  test('аудио «будится» первым действием пользователя', () => {
    bootstrap();
    assert.ok(env.listenerTypes(env.documentListeners).includes('pointerdown'));
  });

  test('свайп подключён к контейнеру приложения', () => {
    bootstrap();
    const missing = ['touchstart', 'touchmove', 'touchend', 'touchcancel'].filter(
      (type) => !env.mainListeners.includes(type),
    );
    assert.deepEqual(missing, []);
  });

  test('панель получает обработчики строк, подсказок и кнопок для сенсорных экранов', () => {
    bootstrap();
    for (const type of ['input', 'dblclick', 'focusout', 'click', 'row:validated', 'rows:rendered']) {
      assert.ok(env.panelListeners.includes(type), `на панели нет обработчика ${type}`);
    }
  });

  test('оффлайн-режим регистрируется после полной загрузки страницы, один раз', () => {
    bootstrap();

    const loads = env.windowListeners.filter(({ type }) => type === 'load');
    assert.equal(loads.length, 1);
    assert.deepEqual(loads[0].options, { once: true });
  });

  test('настройки применяются: сохранённая тёмная тема включается сразу', () => {
    env.saveSettings({ theme: THEMES.DARK });
    bootstrap();

    assert.equal(env.documentElement.className, THEMES.DARK);
    assert.equal(env.nodes.slider.checked, false);
  });
});
