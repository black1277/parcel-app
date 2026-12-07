import js from '@eslint/js';
import globals from 'globals';

export default [
  {
    ignores: ['public/**', 'dist/**', '.parcel-cache/**', 'node_modules/**', 'src/data/index.js'],
  },
  js.configs.recommended,
  {
    files: ['src/**/*.js'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      // process.env.NODE_ENV Parcel подставляет при сборке
      globals: { ...globals.browser, process: 'readonly' },
    },
    rules: {
      eqeqeq: ['error', 'always'],
      'no-var': 'error',
      'prefer-const': 'error',
      'no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    },
  },
  {
    files: ['scripts/**', 'tests/**', 'eslint.config.js', 'cypress.config.js'],
    languageOptions: { ecmaVersion: 2022, sourceType: 'module', globals: globals.node },
  },
  {
    // заготовка service worker: обычный скрипт, а не модуль; SW_CONFIG подставляется при сборке
    files: ['scripts/service-worker.template.js'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'script',
      globals: { ...globals.serviceworker, SW_CONFIG: 'readonly' },
    },
  },
  {
    files: ['cypress/**/*.js'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: { ...globals.browser, ...globals.mocha, cy: 'readonly', Cypress: 'readonly' },
    },
  },
];
