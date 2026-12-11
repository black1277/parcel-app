import assert from 'node:assert/strict';
import { test } from 'node:test';
import { useAppDom } from '../../helpers/appDom.js';

/** main.js, пока страница ещё загружается: старт откладывается до DOMContentLoaded. */

const env = useAppDom({ readyState: 'loading' });

test('страница ещё загружается — старт откладывается до DOMContentLoaded', async () => {
  await import('../../../src/main.js');
  assert.equal(env.nodes.main.innerHTML, '', 'до события ничего не нарисовано');

  const [listener] = env.documentListeners.filter(({ type }) => type === 'DOMContentLoaded');
  assert.ok(listener, 'ожидается DOMContentLoaded');

  listener.handler();
  assert.match(env.nodes.main.innerHTML, /id="panel"/);
});
