import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SERVICE_WORKER_URL, registerServiceWorker } from '../../src/pwa/registerServiceWorker.js';

test('в production регистрирует sw.js', async () => {
  const calls = [];
  const registration = { scope: '/' };
  const nav = { serviceWorker: { register: async (url) => (calls.push(url), registration) } };

  assert.equal(SERVICE_WORKER_URL, 'sw.js');
  assert.equal(await registerServiceWorker({ enabled: true, nav }), registration);
  assert.deepEqual(calls, ['sw.js']);
});

test('в режиме разработки service worker не регистрируется', async () => {
  let called = false;
  const nav = { serviceWorker: { register: async () => (called = true) } };
  assert.equal(await registerServiceWorker({ enabled: false, nav }), null);
  assert.equal(called, false);
});

test('браузер без поддержки service worker — тихо ничего не делаем', async () => {
  assert.equal(await registerServiceWorker({ enabled: true, nav: {} }), null);
  assert.equal(await registerServiceWorker({ enabled: true, nav: undefined }), null);
});

test('ошибка регистрации не ломает приложение', async () => {
  const nav = {
    serviceWorker: {
      register: async () => {
        throw new Error('SecurityError');
      },
    },
  };
  const original = console.error;
  console.error = () => {};
  try {
    assert.equal(await registerServiceWorker({ enabled: true, nav }), null);
  } finally {
    console.error = original;
  }
});

test('по умолчанию (тесты идут не в production) регистрация выключена', async () => {
  let called = false;
  const nav = { serviceWorker: { register: async () => (called = true) } };
  assert.notEqual(process.env.NODE_ENV, 'production');
  assert.equal(await registerServiceWorker({ nav }), null);
  assert.equal(called, false);
});
