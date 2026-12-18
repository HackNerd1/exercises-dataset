import {defineConfig, globalIgnores} from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
import stylistic from '@stylistic/eslint-plugin';
import tailwind from 'eslint-plugin-better-tailwindcss';

export default defineConfig([
  ...nextVitals, ...nextTs,
  {rules: {'@next/next/no-img-element': 'off'}},
  {
    plugins: {'@stylistic': stylistic},
    rules: {
      '@stylistic/padding-line-between-statements': [
        'warn',
        {blankLine: 'always', prev: '*', next: 'function'},
      ],
      '@stylistic/lines-between-class-members': [
        'warn',
        {enforce: [{blankLine: 'always', prev: '*', next: 'method'}]},
      ],
      'no-empty': ['error', {allowEmptyCatch: true}],
      'no-nested-ternary': 'error',
      eqeqeq: 'error',
      'no-console': ['warn', {allow: ['warn', 'error']}],
    },
  },
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: {parserOptions: {projectService: true, tsconfigRootDir: import.meta.dirname}},
    rules: {
      '@typescript-eslint/no-unused-vars': ['error', {argsIgnorePattern: '^_'}],
      // Use the TypeScript-aware rule so declaration merging is handled without
      // silently allowing duplicate runtime declarations.
      'no-redeclare': 'off',
      '@typescript-eslint/no-redeclare': [
        'error',
        {builtinGlobals: true, ignoreDeclarationMerge: true},
      ],
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/no-misused-promises': 'error',
      '@typescript-eslint/switch-exhaustiveness-check': 'error',
      '@typescript-eslint/await-thenable': 'error',
      '@typescript-eslint/require-await': 'error',
      '@typescript-eslint/only-throw-error': 'error',
    },
  },
  {files: ['scripts/**/*.mjs'], rules: {'no-console': 'off'}},
  {
    ...tailwind.configs['recommended-warn'],
    files: ['src/**/*.{ts,tsx}'],
    settings: {'better-tailwindcss': {entryPoint: 'src/app/css/globals.css'}},
  },
  globalIgnores(['.next/**', 'public/**', 'playwright-report/**', 'test-results/**', 'next-env.d.ts']),
]);
