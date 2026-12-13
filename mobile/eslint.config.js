const js = require('@eslint/js');
const { defineConfig } = require('eslint/config');
const globals = require('globals');
const tseslint = require('typescript-eslint');

module.exports = defineConfig([
  { ignores: ['node_modules/**', '.expo/**', '.verification/**', 'dist/**', 'android/**', 'ios/**'] },
  js.configs.recommended,
  tseslint.configs.recommended,
  {
    languageOptions: {
      globals: { ...globals.node, __DEV__: 'readonly' },
    },
  },
  {
    files: ['*.config.js', 'plugins/*.js'],
    rules: { '@typescript-eslint/no-require-imports': 'off' },
  },
  {
    files: ['**/__tests__/**/*.{ts,tsx,js,jsx}'],
    languageOptions: { globals: globals.jest },
  },
]);
