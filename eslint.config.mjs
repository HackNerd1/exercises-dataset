import {defineConfig, globalIgnores} from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
import tailwind from 'eslint-plugin-better-tailwindcss';

export default defineConfig([
  ...nextVitals, ...nextTs,
  {rules: {'@next/next/no-img-element': 'off'}},
  {
    ...tailwind.configs['recommended-warn'],
    files: ['src/**/*.{ts,tsx}'],
    settings: {'better-tailwindcss': {entryPoint: 'src/app/css/globals.css'}},
  },
  globalIgnores(['.next/**', 'public/**', 'playwright-report/**', 'test-results/**', 'next-env.d.ts']),
]);
