# Changelog

## 0.4.0 - 2026-12-17

### Added

- 新增 `defineTheme({ name, base, light, dark })`，以 athena 默认主题补全 10 类 token，`base` 同时作用于 light/dark，模式配置覆盖对应模式。
- 新增主题名称持久化：`persistTheme`、`themeStorageKey`、`themeStorage`、`initialThemeName`、`currentThemeName`。
- 新增 `cssLayer` 选项，默认输出 `@layer element-plus, qst-ui-system;` 与 `@layer qst-ui-system { ... }`。
- 新增 `@itshixun/qst-ui-system/unocss` 子路径入口。
- 发布未压缩与压缩的 CJS/ESM 产物（ESM 使用 `.mjs`，兼容 Node 原生 ESM），并为全部 JS 产物生成 `.map` sourcemap。
- 新增 `exports`、`sideEffects: false` 与子路径类型声明。

### Changed

- `setThemeClassByName` 改为主要切换入口，切换时同步 `currentThemeName` 并持久化主题名称；持久化内容不再写索引。
- `initQstTheme` 支持按名称恢复主题，主题列表顺序变化不会再造成错位。
- `autoResetStyleInjection` 启用时同时监听 `<style>` 与 `<link rel="stylesheet">`，并修复重复初始化的 observer 泄漏与空节点保护。
- `defaultThemeList` 使用 `defineTheme` 重写，移除 spacing、font-size、component-size 等重复配置，输出数据与原默认主题一致。
- 生成主题 CSS 时清理嵌入样式中的 `@charset`，避免非法位置输出。
- 重构默认主题示例与示例应用，优先按主题名称切换和恢复。
- 补充 README 的包名、ThemeOption 字段、`@layer` 使用方式、持久化说明与 token/原子类对照表。

### Deprecated

- `initialThemeIndex`、`currentThemeIndex` 保留兼容但标记为 `@deprecated`。
- `setThemeClassByIndex` 保留兼容，内部按名称切换并持久化名称。
- `autoResetStyleInjection` 默认在启用 CSS layer 时关闭；未采用 layer 时可显式启用作为兜底。

### Breaking Changes / Migration

- `generateUnocssTheme` 等 UnoCSS 构建期 API 不再从包根导出，请改为：

  ```ts
  import { generateUnocssTheme } from '@itshixun/qst-ui-system/unocss';
  ```

- 主题 CSS 默认进入 `qst-ui-system` 层。使用 layer 时，请将 Element Plus 样式导入前置的 `element-plus` 层：

  ```css
  @layer element-plus, qst-ui-system;
  @import 'element-plus/dist/index.css' layer(element-plus);
  @import 'element-plus/theme-chalk/dark/css-vars.css' layer(element-plus);
  ```

  如需沿用未分层的旧行为，可传入 `cssLayer: false`；此时 `autoResetStyleInjection` 默认启用。

- `initQstTheme` 默认优先恢复已持久化的主题名称。需要固定初始主题时请使用 `initialThemeName`；旧 `initialThemeIndex` 仅作为兼容回退。
