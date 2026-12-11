import assert from 'node:assert/strict';
import { join, relative } from 'node:path';
import { describe, test } from 'node:test';
import {
  BUILT_IN_FONTS,
  FONT_SIZE,
  THEMES,
  USER_FONT_CLASS,
  USER_FONT_CSS_VARIABLE,
} from '../../../src/config/constants.js';
import {
  SRC,
  findRuleBody,
  listFiles,
  parseCssRules,
  pixels,
  readProjectFile,
  stripCssComments,
} from '../../helpers/files.js';

/**
 * Проверки CSS и разметки «по тексту» (браузера в тестах нет): стили на месте,
 * переменные определены, JS и CSS договариваются об одних и тех же именах.
 */

const STYLES_DIR = join(SRC, 'styles');
const cssFiles = listFiles(STYLES_DIR, { extension: '.css' });
const readCss = (file) => readProjectFile(relative(join(SRC, '..'), file));

// «живой» CSS: закомментированные правила в расчёт не идут
const liveCss = cssFiles.map((file) => stripCssComments(readCss(file))).join('\n');
const rules = parseCssRules(liveCss);

const hasClass = (name) => new RegExp(`\\.${name}(?![\\w-])`).test(liveCss);
const hasId = (name) => new RegExp(`#${name}(?![\\w-])`).test(liveCss);
const styleRules = (fileName) => parseCssRules(readProjectFile('src', 'styles', 'components', fileName));

describe('файлы стилей', () => {
  test('комментарии закрыты и не вложены, фигурные скобки сбалансированы', () => {
    for (const file of cssFiles) {
      const css = readCss(file);
      const name = relative(STYLES_DIR, file);
      let rest = css;
      while (rest.includes('/*')) {
        const open = rest.indexOf('/*');
        const close = rest.indexOf('*/', open + 2);
        assert.notEqual(close, -1, `${name}: незакрытый комментарий`);
        assert.ok(!rest.slice(open + 2, close).includes('/*'), `${name}: вложенный комментарий`);
        rest = rest.slice(close + 2);
      }
      const code = stripCssComments(css);
      assert.equal(code.split('{').length, code.split('}').length, `${name}: скобки { } не сбалансированы`);
    }
  });

  test('index.css подключает каждый файл ровно один раз и не ссылается на отсутствующие', () => {
    const index = stripCssComments(readProjectFile('src', 'styles', 'index.css'));
    const imported = [...index.matchAll(/@import\s+'(\.[^']+)'/g)].map((match) =>
      join(STYLES_DIR, match[1]),
    );
    const expected = cssFiles.filter((file) => !file.endsWith('index.css'));

    assert.equal(new Set(imported).size, imported.length, 'есть дубли @import');
    assert.deepEqual([...imported].sort(), [...expected].sort());
  });
});

describe('согласованность с JS и разметкой', () => {
  test('классы, которые JS назначает сам, имеют стили', () => {
    const classes = [
      ...BUILT_IN_FONTS, // шрифты панели и подписей
      USER_FONT_CLASS, // свой шрифт
      ...Object.values(THEMES), // тема на <html>
      'hide', // эффект исчезновения при смене страницы
      'grey', // блокировка переключателей при результатах поиска
      'fadeOpacity', // всплывающий прогресс случайной страницы
      'touch-actions', // панель на сенсорном устройстве
      'row-action', // кнопка 🔊 / +
      'help-btn', // кнопка help у неверного ответа
      'link-page', // ссылка на страницу
      'active', // активная ссылка
      'ellipsis', // «…» в свёрнутой навигации
      'editor', // поле ответа
      'done', // верный ответ
      'err', // неверный ответ
      'el', // строка тренажёра
      'editor-wrap', // обёртка поля ответа
      'side-footer', // строка с количеством выражений внизу панели настроек
    ];
    const missing = classes.filter((name) => !hasClass(name));
    assert.deepEqual(missing, [], `нет стилей для классов: ${missing.join(', ')}`);
  });

  test('элементы, на которые стили опираются по id, существуют в разметке', () => {
    const markup = [
      readProjectFile('src', 'index.html'),
      ...['langToggle', 'fontToggles', 'panel', 'navigation'].map((name) =>
        readProjectFile('src', 'ui', 'templates', `${name}.js`),
      ),
    ].join('\n');

    for (const id of ['show', 'main', 'panel', 'links', 'progress', 'side-checkbox', 'applyFontUrl']) {
      assert.ok(hasId(id), `в CSS нет правил для #${id}`);
      assert.match(markup, new RegExp(`id="${id}"`), `в разметке нет элемента #${id}`);
    }
  });
});

describe('темы и переменные', () => {
  test('обе темы определяют один и тот же набор переменных', () => {
    const variablesOf = (themeClass) => {
      const body = findRuleBody(rules, `.${themeClass}`);
      assert.ok(body, `не найдено правило .${themeClass}`);
      return [...body.matchAll(/(--[\w-]+)\s*:/g)].map((match) => match[1]).sort();
    };
    const light = variablesOf(THEMES.LIGHT);
    const dark = variablesOf(THEMES.DARK);
    assert.ok(light.length > 0);
    assert.deepEqual(dark, light);
  });

  test('каждая используемая переменная var(--x) определена в :root, в теме или задаётся из JS', () => {
    const defined = new Set([...liveCss.matchAll(/(--[\w-]+)\s*:/g)].map((match) => match[1]));
    const setByJs = new Set([USER_FONT_CSS_VARIABLE]);
    const used = [...new Set([...liveCss.matchAll(/var\(\s*(--[\w-]+)/g)].map((match) => match[1]))];

    assert.deepEqual(
      used.filter((name) => !defined.has(name) && !setByJs.has(name)),
      [],
    );
  });

  test('переменная размера шрифта, которой управляет JS, определена в :root', () => {
    const root = findRuleBody(rules, ':root');
    assert.ok(root, 'нет правила :root');
    const match = new RegExp(`${FONT_SIZE.CSS_VARIABLE}\\s*:\\s*(\\d+(?:\\.\\d+)?)`).exec(root);
    assert.ok(match, `в :root нет ${FONT_SIZE.CSS_VARIABLE}`);

    // стартовое значение лежит в допустимых пределах, а в разметке показано то же число
    const initial = Number(match[1]);
    assert.ok(initial >= FONT_SIZE.MIN && initial <= FONT_SIZE.MAX);
    assert.match(readProjectFile('src', 'index.html'), new RegExp(`id="fsize"[^>]*>${initial}<`));
  });

  test('шрифт пользователя применяется через переменную, которую выставляет JS', () => {
    const body = findRuleBody(rules, `.${USER_FONT_CLASS}`);
    assert.ok(body, `нет правила .${USER_FONT_CLASS}`);
    assert.ok(body.includes(`var(${USER_FONT_CSS_VARIABLE}`));
  });
});

describe('кнопки у поля ответа на сенсорных экранах', () => {
  // Кнопка «+» / 🔊 стоит у правого края и не двигается, когда появляется help:
  // help встаёт левее неё.
  const action = findRuleBody(styleRules('row-action.css'), '.row-action');
  const help = findRuleBody(styleRules('help-button.css'), '.help-btn');
  const helpBesideAction = findRuleBody(
    styleRules('help-button.css'),
    '.editor-wrap:has(.row-action) .help-btn',
  );

  test('кнопка действия не сдвигается при появлении help', () => {
    assert.doesNotMatch(
      stripCssComments(readProjectFile('src', 'styles', 'components', 'row-action.css')),
      /~\s*\.row-action/,
      'нет правил, двигающих кнопку действия',
    );
    assert.equal(pixels(action, 'right'), 8);
  });

  test('help рядом с кнопкой действия стоит левее неё и не перекрывает её', () => {
    assert.ok(helpBesideAction, 'нет правила для help рядом с кнопкой действия');
    const actionLeftEdge = pixels(action, 'right') + pixels(action, 'width');
    assert.ok(pixels(helpBesideAction, 'right') > actionLeftEdge);
  });

  test('без кнопки действия help остаётся у правого края', () => {
    assert.equal(pixels(help, 'right'), 10);
  });
});
