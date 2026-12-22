# Changelog

## 0.5.2 - 2026-12-22

### Fixed

- 修复 dark 模式下 Element Plus radio/checkbox 按钮组因 `fill-color-blank` 透明导致相邻按钮 outline 叠加、边框显示为 2px 的问题；按钮 inner 现在使用不透明背景变量，同时保留选中、勾选与禁用状态色。

### Changed

- 版本升级至 `0.5.2`。
- 补充 radio/checkbox button 背景变量覆盖的分层回归测试。

## 0.5.1 - 2026-12-22

### Fixed

- 修复局部 `--el-dark` / `--el-light` 作用域只覆盖主题原始 token、Element Plus 派生变量仍继承全局 light 值的问题；派生变量现在在主题根及同元素、后代、祖先局部模式作用域按当前模式重新计算，并支持自定义 namespace。
- 修复局部 dark/light 模式下未显式设置文字颜色的元素仍继承全局模式计算字色的问题；局部作用域默认文字颜色现在跟随当前模式的 `--el-text-color-primary`，显式文字颜色样式保持优先。

### Changed

- 版本升级至 `0.5.1`。
- `examples/main` 主题编辑器补充显式 `color-text-primary` / `color-text-regular` 字色类，规范示例字色样式。
- 同步更新根目录与包内 README 的局部 light/dark 模式说明，补充派生变量与默认文字颜色行为。

## 0.5.0 - 2026-12-22

### Added

- `qstUiPreset` 改为基于 UnoCSS `presetWind3` 的完整 preset，内置 `presetWind3` 的 rules、shortcuts、variants、preflights、extractor 等能力。
- `qstUiPreset` 深度合并 QST 主题与 Wind3 默认主题，QST token 覆盖同名项，同时保留 Wind3 默认能力；支持透传 `important`、`preflight`、`dark`、`prefix`、`variablePrefix` 等 `presetWind3` options。
- `qstUiPreset` 继续支持 `themeList`、`namespace`、`cssReset`、`uiLibs`、`cssLayer`、`extraColorConfig`，并保留静态主题 CSS preflight。

### Fixed

- 修复基于 `presetWind4` 时 `right-spacing-xxxs`、`-right-spacing-xxxs`、`inset-spacing-*`、`translate-x-spacing-*`、`basis-spacing-*` 等 QST 命名 spacing 原子类无法识别的问题；`qstUiPreset` 以 `presetWind3` 为基础后可正常生成。

### Changed

- 版本升级至 `0.5.0`。
- 使用 `@itshixun/qst-ui-system` + UnoCSS 时，必须以 `qstUiPreset()` 作为唯一 Wind 基础 preset，不得单独注册 `presetWind3()` 或 `presetWind4()`。
- `qstUiPreset()` 已内置 `presetWind3`，不再需要与 `presetWind4()` 组合使用；`examples/main/uno.config.ts` 已迁移为 `presets: [qstUiPreset(...)]`，断点配置键改为 `breakpoints`。
- `generateUnocssTheme()` 保留为底层/兼容 API，继续提供 `presetWind4` 兼容的 `radius`、`text`、`leading` 与 `spacing` 字段。
- 新增 `unocss` optional peerDependency 与 devDependency；Rollup 将 `unocss/preset-wind3` 标记为 external。
- 同步更新根目录、包内及 `examples/main` README 的 UnoCSS 接入与 `0.4.x -> 0.5.0` 迁移说明。

## 0.4.6 - 2026-12-21

### Added

- 新增 `ResolvedThemeConfig`、`ResolvedUITheme` 类型表示 `defineTheme` 的完整 token 输出，同时保留 `UITheme` 兼容类型。
- 新增 `ThemeTargetElement`、`ThemeStorage` 最小结构类型，`HTMLElement` 与 `Storage` 保持可直接赋值。
- 新增 `SupportedUILib` 类型和 `generateCssVarEntries` 辅助函数；公开类型测试与 `typecheck` / `typecheck:dist` 脚本。

### Fixed

- 开启 `strict`、`noUncheckedIndexedAccess`、`exactOptionalPropertyTypes`，修复 UnoCSS 索引、可选属性与主题初始化类型问题。
- 修复 `generateUnocssTheme` 与 `qstUiPreset` 声明丢失 `colors.primary` 等主色键的问题。
- 修复 runtime + `cssLayer: false` 时 `autoResetStyleInjection` 默认值未按文档开启的问题。
- 主题初始化/注入时克隆主题配置，`updateThemeColor` 不再污染 `defaultThemeList` 或调用方对象。
- 重复初始化更换或清空 `themeList` 时清理旧主题 class，保留 `qst-theme`、宿主 class 和 SSR 首屏类名。
- 颜色解析改用 `parseToRgba`；`var()`、`currentColor`、OKLCH 等无法解析的颜色保留原变量并跳过 `-rgb`/色阶，不再抛错。
- 增加主题名、namespace、CSS layer、token key/value 校验和 CSS 选择器转义，阻止无效配置和 CSS 注入。
- Node-safe 的 `generator` / `vite` 声明不再依赖 `HTMLElement`、`Storage` 等 DOM 全局类型。
- 修复 `examples/main/uno.config.ts` 中主题对象赋值给 UnoCSS `Theme` 时的 `colors` 类型报错。

### Changed

- 版本升级至 `0.4.6`。
- `examples/main` 的 TypeScript 配置调整为 solution-style，拆分 `tsconfig.app.json` 与 `tsconfig.node.json`，并将 `build:example` 更新为 `vue-tsc -b && vp build --mode production`。
- `examples/main` 与 UnoCSS 推荐示例从已弃用的 `presetUno` 迁移到 `presetWind4`，断点配置键同步改为 `breakpoint`。
- `generateUnocssTheme()` 增加 `presetWind4` 兼容的 `radius`、`text`、`leading` 映射并修正公开 `colors` 类型；旧版 `presetUno` 字段继续保留。
- `UILib` 保持兼容联合类型，但明确当前仅实现 `element-plus`；传入其他值会发出 warning。
- 默认导出的主题配置使用 `ResolvedUITheme` 类型；`defineTheme` 移除双重断言和冗余克隆。
- 虚线 token 的 UnoCSS 递归映射修复，并在 `./unocss` 暴露纯函数 `generateCssVarEntries`。
- 完善枚举、公共类型和函数的 JSDoc，以及 README 的类型与边界行为说明。

## 0.4.5 - 2026-12-19

### Added

- `defaultThemeList` 中的 `athena`、`uplus`、`purple` 默认主题新增 `extra-color` 配置，包含 `brand: #2563eb`、`accent: #7c3aed`、`highlight: #14b8a6` 三种附加色（light/dark 共用）。
- 示例应用主题编辑器预览区新增“自定义附加色”展示，动态渲染当前主题的色块、key 与色值，并随主题切换、日夜模式切换和配置编辑实时更新。

### Changed

- 版本升级至 `0.4.5`。

## 0.4.4 - 2026-12-19

### Added

- `generateUnocssTheme` 新增 options 形式 `{ namespace, themeList, extraColorConfig }`，自动从 `themeList` 中所有主题的 light/dark `ThemeConfig` 收集 `ThemeCategory.ExtraColor` key，并生成 `colors.extra` 映射；不再需要重复维护 `extraColorConfig`。
- `qstUiPreset` 自动从 `themeList` 生成 extra 颜色原子类映射；`extraColorConfig` 保留为可选补充，用于构建期无法枚举的运行时动态颜色 key。
- `ThemeTokenConfig<ThemeCategory.ExtraColor>` 支持任意字符串 key 的颜色配置类型。

### Changed

- 版本升级至 `0.4.4`。
- 保持 `generateUnocssTheme()`、`generateUnocssTheme('--el')` 与旧位置参数 `generateUnocssTheme('--el', extraColorConfig)` 调用兼容。
- 同步更新根目录与包内 README 的 UnoCSS extra-color 用法说明。

## 0.4.3 - 2026-12-18

### Fixed

- 修复 CSS layer 后 `qst-ui-system` 层优先级高于 `element-plus` 层时，`override_element_plus.scss` 的按钮 focus/active 及 link、text、has-bg 直接颜色覆盖抢占 Element Plus 禁用、hover、active 等状态规则的问题；禁用按钮不再出现按下或聚焦高亮。
- 修复按钮高度与内边距覆盖抢占 `.el-button.is-link` 的 `height:auto` 以及 `.el-button.is-circle` 各尺寸原生内边距的问题。
- 修复表单 label 固定高度/行高抢占 `.el-form--label-top` 自动高度与按尺寸行高的问题。
- 补充 Element Plus 分层覆盖回归测试，并修复包内既有 stylelint 基线问题（放行 Element Plus BEM 类名、整理 normalize/override SCSS 格式），`pnpm lint:style:check` 现在可通过。

## 0.4.2 - 2026-12-18

### Changed

- normalize/reset 样式拆分到最低优先级的独立 `qst-ui-normalize` 层，Element Plus 覆盖与主题变量保留在 `qst-ui-system` 层，避免 normalize 覆盖 Element Plus 等组件库样式。
- 默认层顺序更新为 `@layer qst-ui-normalize, element-plus, qst-ui-system;`；宿主需在最早的层顺序声明中前置 `qst-ui-normalize`，README 已补充接入与迁移说明。
- 恢复提交 `0a51dfc` 从 normalize 中删除的通用元素重置选择器（如 `body div`、`span`、`object` 等），并统一置于最低优先级 `qst-ui-normalize` 层。

## 0.4.1 - 2026-12-18

### Added

- 新增构建期静态主题 CSS 能力：`generateThemeCss` 返回 `base` / `variables` / `css`，`generateThemeVariableStyles` 支持只生成变量覆盖，`wrapThemeStyles` 统一处理 CSS layer。
- 新增 `ThemeOption.styleMode`（`runtime` / `static`，默认 `runtime`）与 `ThemeOption.styleNonce`，支持静态 CSS 混合模式和严格 CSP 下的运行时 nonce。
- 新增 `THEME_BASE_CLASS`（`qst-theme`）通用主题类；覆盖样式同时匹配 `.qst-theme` 与主题名，支持运行时新增主题名。
- 新增 `@itshixun/qst-ui-system/generator` Node-safe 生成入口、`@itshixun/qst-ui-system/vite` 的 `qstUiThemeCss` 虚拟 CSS 插件与 `qst-ui-theme` CLI。
- 新增 `qstUiPreset` UnoCSS preset，保留 `generateUnocssTheme` 原子类映射，并通过 `preflights` 输出静态主题 CSS。
- 初始主题解析支持识别目标元素上已有的有效主题类名，便于 SSR/HTML 首屏预置主题 class。

### Changed

- `styleMode: 'static'` 下，`initQstTheme` 不注入初始全量 `<style>`；显式调用 `injectThemeStyle` / `updateThemeColor` 只注入主题变量覆盖，不重复注入 normalize 与 Element Plus 覆盖样式。
- 修复主题基础规则在 light/dark 循环中重复生成的问题。
- `autoResetStyleInjection` 在 static 模式下默认关闭，显式设为 `true` 时仍启用。
- 示例应用接入 Vite 插件、`virtual:qst-theme.css` 与 static 模式；本地存储/编辑主题使用变量覆盖层。
- 更新 README 的静态 CSS、CLI、Vite、UnoCSS preset、CSP nonce 与首屏主题 class 说明。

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
