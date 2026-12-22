import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import globals from 'globals';
export default tseslint.config(
  { ignores: ['dist/**', 'node_modules/**', '.audit-tools/**', 'audit/**', 'test-results/**', 'playwright-report/**'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  { files: ['src/**/*.{ts,tsx}'], languageOptions: { globals: globals.browser }, rules: {
    '@typescript-eslint/no-explicit-any': 'error',
    '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
  } },
  { files: ['src/features/**/*.{ts,tsx}', 'src/components/**/*.{ts,tsx}'], ignores: ['src/features/**/data/**'], rules: {
    'no-restricted-imports': ['error', { patterns: [{ group: ['**/data/mock*', '**/data/ehrPatientData'], allowTypeImports: true, message: 'Read demo records through clinicalService; component imports may only use types.' }] }],
  } },
);
