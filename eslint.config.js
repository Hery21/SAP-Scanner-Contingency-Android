const { defineConfig, globalIgnores } = require('eslint/config')
const expoConfig = require('eslint-config-expo/flat')
const eslintConfigPrettier = require('eslint-config-prettier')

module.exports = defineConfig([
  globalIgnores([
    '.expo/**',
    '.phase-runner/**',
    'android/**',
    'coverage/**',
    'dist/**',
    'ios/**',
    'node_modules/**',
  ]),
  expoConfig,
  {
    files: ['**/*.{ts,tsx}'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/consistent-type-imports': [
        'error',
        { prefer: 'type-imports', fixStyle: 'inline-type-imports' },
      ],
    },
  },
  // Last: switches off every ESLint rule that Prettier already owns.
  eslintConfigPrettier,
])
