import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';
import angular from 'angular-eslint';

export default tseslint.config(
  { ignores: ['docs/**', 'dist/**', 'node_modules/**'] },
  {
    files: ['src/**/*.ts'],
    extends: [eslint.configs.recommended, ...tseslint.configs.recommended],
    rules: {
      // Keep the existing app's typing/style choices outside this dependency upgrade.
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-unused-vars': 'off',
      '@typescript-eslint/no-unused-expressions': 'off',
      'prefer-const': 'off',
      'no-prototype-builtins': 'off'
    }
  },
  { files: ['src/**/*.html'], languageOptions: { parser: angular.templateParser },
    rules: { '@angular-eslint/template/banana-in-box': 'error' },
    plugins: { '@angular-eslint/template': angular.templatePlugin } }
);
