// ESLint 설정. 파일 줄 수 한도는 .claude/line-limits.json 하나에서 읽어 훅과 같은 값을 쓴다.
import { readFileSync } from 'node:fs';
import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import prettier from 'eslint-config-prettier';
import globals from 'globals';

const limits = JSON.parse(readFileSync(new URL('./.claude/line-limits.json', import.meta.url)));
const maxFor = (glob) => limits.rules.find((r) => r.glob === glob).maxLines;
const CODE_MAX = maxFor('**/*.{ts,tsx,js,mjs,cjs,jsx}');
const TEST_MAX = maxFor('**/*.{test,spec}.{ts,tsx,js,mjs}');
const maxLines = (max) => ['error', { max, skipBlankLines: false, skipComments: false }];

export default tseslint.config(
  { ignores: ['node_modules', 'dist', 'coverage', 'android', 'ios', 'public/assets'] },
  js.configs.recommended,
  {
    files: ['**/*.{js,mjs,cjs}'],
    languageOptions: { globals: globals.node },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    extends: [tseslint.configs.strictTypeChecked, tseslint.configs.stylisticTypeChecked],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: {
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/switch-exhaustiveness-check': 'error',
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      'max-lines-per-function': ['warn', { max: 60, skipBlankLines: true, skipComments: true }],
      complexity: ['warn', 15],
      'max-depth': ['warn', 4],
      'max-params': ['warn', 4],
    },
  },
  { files: ['**/*.{ts,tsx,js,mjs,cjs,jsx}'], rules: { 'max-lines': maxLines(CODE_MAX) } },
  { files: ['**/*.{test,spec}.{ts,tsx,js,mjs}'], rules: { 'max-lines': maxLines(TEST_MAX) } },
  prettier,
);
