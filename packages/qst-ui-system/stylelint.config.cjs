/** @type {import('stylelint').Config} */
module.exports = {
  ignoreFiles: ['./dist/**/*', './docs/**/*', './src/styles/css/**/*'],
  // 继承推荐规范配置
  extends: [
    'stylelint-config-standard',
    'stylelint-config-recommended-scss',
    'stylelint-config-recommended-vue/scss',
    'stylelint-config-html/vue',
    'stylelint-config-recess-order',
  ],
  // 指定不同文件对应的解析器
  overrides: [
    {
      files: ['**/*.{vue,html}'],
      customSyntax: 'postcss-html',
    },
    {
      files: ['**/*.{css,scss}'],
      customSyntax: 'postcss-scss',
    },
    {
      files: ['**/src/styles/scss/override_element_plus.scss'],
      rules: {
        'selector-class-pattern': [
          '^[a-z][a-z0-9]*(?:-[a-z0-9]+)*(?:__[a-z0-9]+(?:-[a-z0-9]+)*)?(?:--[a-z0-9]+(?:-[a-z0-9]+)*)?$',
          { resolveNestedSelectors: true },
        ],
      },
    },
  ],
  // 自定义规则
  rules: {
    // 允许 global 、export 、v-deep等伪类
    'selector-pseudo-class-no-unknown': [
      true,
      {
        ignorePseudoClasses: ['global', 'export', 'v-deep', 'deep'],
      },
    ],
    'no-duplicate-selectors': null,
    'declaration-property-value-no-unknown': null,
    'color-hex-length': null,
  },
};
