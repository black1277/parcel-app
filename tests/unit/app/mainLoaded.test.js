import assert from 'node:assert/strict';
import { test } from 'node:test';
import { useAppDom } from '../../helpers/appDom.js';

/** main.js, когда страница уже загружена: приложение стартует сразу. */

const env = useAppDom({ readyState: 'complete' });

test('страница уже загружена — приложение стартует при импорте, без ожидания событий', async () => {
  await import('../../../src/main.js');

  assert.match(env.nodes.main.innerHTML, /id="panel"/);
  assert.deepEqual(
    env.documentListeners.filter(({ type }) => type === 'DOMContentLoaded'),
    [],
  );
});
