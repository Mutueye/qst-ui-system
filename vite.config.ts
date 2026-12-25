import { defineConfig } from 'vite-plus';

export default defineConfig({
  lint: {
    ignorePatterns: [
      'packages/**',
      'docs/**',
      '**/dist/**',
      '**/coverage/**',
      'apps/theme-editor/test/**',
    ],
    plugins: ['typescript', 'vue'],
    categories: {
      correctness: 'error',
    },
    jsPlugins: [{ name: 'vite-plus', specifier: 'vite-plus/oxlint-plugin' }],
    rules: {
      'vite-plus/prefer-vite-plus-imports': 'error',
      'vue/no-dupe-keys': 'off',
    },
    options: {
      typeAware: true,
      typeCheck: true,
    },
    overrides: [
      {
        files: ['apps/theme-editor/**'],
        env: { browser: true, node: true },
        globals: { defineEmits: 'readonly', defineProps: 'readonly' },
      },
    ],
  },
  fmt: {
    semi: true,
    tabWidth: 2,
    bracketSpacing: true,
    bracketSameLine: true,
    singleQuote: true,
    trailingComma: 'all',
    arrowParens: 'always',
    printWidth: 100,
    htmlWhitespaceSensitivity: 'ignore',
    vueIndentScriptAndStyle: true,
    sortPackageJson: false,
    ignorePatterns: [
      'packages/**',
      'docs/**',
      '**/dist/**',
      '**/coverage/**',
      'apps/theme-editor/README.md',
    ],
  },
});
