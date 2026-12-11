import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Корень проекта и его основные папки. */
export const ROOT = fileURLToPath(new URL('../../', import.meta.url));
export const SRC = join(ROOT, 'src');
export const SCRIPTS = join(ROOT, 'scripts');

/** Текст файла по пути от корня проекта: readProjectFile('src', 'index.html'). */
export const readProjectFile = (...parts) => readFileSync(join(ROOT, ...parts), 'utf8');

/** Все файлы с нужным расширением в папке и подпапках (кроме skipDirs). */
export function listFiles(dir, { extension, skipDirs = [] }) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return skipDirs.includes(name) ? [] : listFiles(path, { extension, skipDirs });
    return name.endsWith(extension) ? [path] : [];
  });
}

export const stripCssComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '');

/** Простейший разбор CSS: пары «селектор { тело }», в том числе внутри @media. Комментарии убираются. */
export function parseCssRules(css) {
  return [...stripCssComments(css).matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, selector, body]) => ({
    selector: selector.trim(),
    body,
  }));
}

/** Тело правила по точному селектору или null. */
export const findRuleBody = (rules, selector) =>
  rules.find((rule) => rule.selector === selector)?.body ?? null;

/** Число пикселей свойства в теле правила: pixels('right: 8px;', 'right') → 8. */
export const pixels = (body, property) =>
  Number(new RegExp(`${property}:\\s*(\\d+)px`).exec(body)?.[1]);
