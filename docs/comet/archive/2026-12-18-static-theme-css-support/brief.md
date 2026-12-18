# 目标

在保留现有运行时注入兼容性的前提下，为 `@itshixun/qst-ui-system` 增加构建期静态主题 CSS 能力：宿主可在构建期用自己的 `themeList` 生成静态 CSS，首屏不依赖 JS 写入 `<style>`；同时保留运行时主题切换、持久化和动态参数调整能力，并支持 CSP nonce。

# 范围

## 静态 CSS 生成与拆分

- `packages/qst-ui-system/src/theme/utils.ts`
  - 保留 `generateThemeStyles`、`generateResetStyles`、`generateCssVarList`、`generateBaseStyles` 的现有导出。
  - 新增 `generateThemeVariableStyles(option)`：只生成各主题 light/dark 的 CSS 变量块与主题基础规则，不包含 normalize 和 Element Plus 覆盖样式。
  - 新增 `generateThemeCss(option)`：返回 `{ base, variables, css }`；`base` 为 normalize/覆盖样式，`variables` 为变量块，`css` 为完整 layer 包装后的 CSS。
  - 新增 `wrapThemeStyles(rawStyles, cssLayer?)`：统一处理 `@layer element-plus, <layer>; @layer <layer> { ... }` 与 `cssLayer: false` 的未分层输出。
  - 修复每个主题的基础规则在 light/dark 循环中重复生成的问题。
- 通用主题选择器：
  - 新增并导出 `THEME_BASE_CLASS = 'qst-theme'`。
  - `generateResetStyles` 替换 `.theme-name-placeholder` 时同时包含 `.qst-theme` 与当前 `themeList` 的主题类名，使运行时新增主题名也能匹配静态覆盖样式。
  - 保留 `.themeName` 选择器，兼容不经过库 API 手动添加主题类名的宿主。

## 运行时混合模式与 CSP

- `packages/qst-ui-system/src/theme/types.ts`
  - 新增 `ThemeStyleMode = 'runtime' | 'static'`。
  - `ThemeOption` 新增 `styleMode?: ThemeStyleMode`，默认 `'runtime'`。
  - `ThemeOption` 新增 `styleNonce?: string`，用于运行时 `<style>` 的 CSP nonce。
- `packages/qst-ui-system/src/theme/theme.ts`
  - `styleMode: 'runtime'` 保持现有全量样式注入行为。
  - `styleMode: 'static'` 时，`initQstTheme` 跳过初始全量 `<style>` 注入，但仍同步 `currentThemeList`、解析初始主题、应用 `.qst-theme` 与主题类名、持久化主题名称。
  - `styleMode: 'static'` 时，显式调用 `injectThemeStyle` 或 `updateThemeColor` 只注入主题变量 CSS（按 `cssLayer` 包装），不重复注入 normalize 和 Element Plus 覆盖样式。
  - 从 runtime 切换到 static 时，移除库创建的运行时 `<style>`；保留宿主自有同 id 样式节点。
  - `styleNonce` 设置时同时写入 `<style>` 的 nonce 属性，未设置时不强制覆盖宿主已有 nonce。
  - `applyThemeClass` 为所有主题目标元素添加 `.qst-theme`；切换时继续清理旧主题类名。
  - 初始主题解析在有效持久化名称、`initialThemeName` 之后，识别目标元素上已存在的有效主题类名，支持首屏前 HTML/SSR 预置主题 class；随后回退 `initialThemeIndex` 与主题列表首项。
  - `autoResetStyleInjection` 在 static 模式下默认关闭；显式设为 `true` 时仍可启用。

## 构建期接入入口

- 新增 `packages/qst-ui-system/src/generator.ts`，提供 Node-safe 纯生成入口：
  - 导出 `defineTheme`、`defaultThemeList`、`generateThemeCss`、`generateThemeStyles`、`generateResetStyles`、`generateThemeVariableStyles`、`wrapThemeStyles`、`THEME_BASE_CLASS`、`DEFAULT_CSS_LAYER` 及相关类型。
  - 不导入 DOM 运行时状态，可在 Vite/Rollup 配置和 Node 脚本中使用。
- 新增 `packages/qst-ui-system/src/vite.ts`，提供 Vite 插件：
  - 导出 `qstUiThemeCss(options)` 与默认虚拟模块 id `virtual:qst-theme.css`。
  - 插件接收宿主构建期 `themeList` 和 `namespace`、`cssReset`、`uiLibs`、`cssLayer` 等静态生成选项；`resolveId`/`load` 返回完整静态 CSS。
  - 宿主在入口导入 `virtual:qst-theme.css`，构建和开发模式均可使用；插件对象不依赖 Vite 运行时包。
- 新增 `packages/qst-ui-system/bin/qst-ui-theme.mjs` CLI：
  - 使用已构建的 `dist/generator.es.mjs` 生成静态 CSS。
  - 支持 `--config <file>`（JSON、JS、CJS、MJS；配置可为 `ThemeOption`、`UITheme[]` 或单个 `UITheme`）、`--out <file>`（必填）、`--namespace`、`--css-layer`、`--no-css-reset`、`--ui-libs`、`--help`。
  - 未传 `--config` 时使用 `defaultThemeList`；自动创建输出目录。
- `packages/qst-ui-system/package.json` 与 `rollup.config.cjs`
  - 增加 `./generator`、`./vite` 子路径导出及 CJS/ESM/types 产物。
  - 增加 `bin.qst-ui-theme`，`files` 包含 `bin`。
  - 保持 `sideEffects: false` 和现有根入口、`./unocss` 入口兼容。

## UnoCSS 可选适配层

- `packages/qst-ui-system/src/unocss.ts` / `themeForUnocss.ts`
  - 保留 `generateUnocssTheme` 现有行为。
  - 新增 `qstUiPreset(options?)`：接收 `themeList`、`namespace`、`cssReset`、`uiLibs`、`cssLayer`、`extraColorConfig`，返回包含 `theme` 与 `preflights` 的 UnoCSS 兼容 preset。
  - `preflights` 通过 `generateThemeCss` 输出完整静态主题 CSS；未传 `themeList` 时使用 `defaultThemeList`。
  - preset 只作为 UnoCSS 宿主的可选适配层，不替代 `./generator`、Vite 插件或 CLI。

## 示例应用与文档

- `examples/main`：
  - `vite.config.ts` 在构建期导入宿主 `defaultThemeList`，接入 `qstUiThemeCss` 插件。
  - `src/main.ts` 导入 `virtual:qst-theme.css`，保持 Element Plus `element-plus` layer 前置。
  - `src/store/theme.ts` 使用 `styleMode: 'static'`；无本地存储主题时只依赖静态 CSS，存在本地存储/运行时新增/编辑主题时调用变量覆盖注入。
  - 更新必要的虚拟模块类型声明。
- 文档：
  - 更新根目录与包内 README：静态模式、`styleNonce`、`qst-theme` 类与首屏预置、`./generator`、Vite 插件、CLI、`qstUiPreset`、CSS layer 顺序与动态编辑边界。
  - 在 CHANGELOG 增加 `Unreleased` 记录；不发布 npm、不修改版本号。

# 非目标

- 不删除或默认关闭现有运行时注入；`styleMode` 默认仍为 `runtime`。
- 不实现服务端动态 CSS 接口或后端持久化主题服务。
- 不新增 Element UI、Ant Design、Vant、Tailwind 适配。
- 不引入新的运行时依赖；不发布 npm 包、不创建 PR、不推送远程。
- 不修改既有主题 token 集合、颜色算法、CSS 变量命名规则或默认主题数据。

# 关键决定

- 静态模式必须显式开启；现有宿主不传 `styleMode` 时行为不变。
- `injectThemeStyle` 在 static 模式下表示“动态变量覆盖”，只注入主题变量 CSS；初始静态 CSS 由宿主构建期产物提供。
- `.qst-theme` 作为通用主题目标类名，与主题名类并存；覆盖样式同时匹配两者，避免运行时新增主题名失效。
- 首屏主题 class 的最终正确性由宿主决定：库支持识别目标元素已有主题类，但 localStorage 与 SSR/HTML class 不一致时仍需宿主在首屏前处理。
- `styleNonce` 只负责设置库创建的 `<style>`，不生成 nonce、不更改宿主 CSP 策略。
- CLI 使用独立 `bin` 脚本消费构建后的 generator；TS 配置由 Vite 插件或编译后的 JS/JSON 提供。

# 验收示例

- A1：`generateThemeCss` 返回 `base`、`variables`、`css` 三部分，`generateThemeStyles` 保持完整 CSS 兼容输出；默认包含 `@layer element-plus, qst-ui-system;`，`cssLayer: false` 返回未分层 CSS；每个主题基础规则只出现一次。
- A2：覆盖样式选择器包含 `.qst-theme` 与当前主题名类；`applyThemeClass` 同时添加 `.qst-theme` 和主题类名；运行时新增主题名无需重生成覆盖样式即可匹配。
- A3：`initQstTheme({ styleMode: 'static' })` 不创建初始 `<style>`，仍正确设置主题类、持久化和初始主题；目标元素已有有效主题类时可作为首屏回退；从 runtime 切换 static 会移除库创建的运行时样式。
- A4：默认 runtime 模式保持原有全量注入；`styleNonce` 写入 `<style>` nonce；static 模式下 `injectThemeStyle` / `updateThemeColor` 只注入变量覆盖 CSS，不包含 normalize 与 Element Plus 覆盖规则。
- A5：`./generator` 可独立导出纯生成 API，`./vite` 的 `qstUiThemeCss` 能通过虚拟模块返回完整静态 CSS；Rollup 产出 CJS/ESM/types，包导出可解析。
- A6：`qst-ui-theme` CLI 支持 JSON/JS/CJS/MJS 配置、`--out` 与选项参数，生成完整 CSS 并可写入嵌套输出目录；无配置时使用默认主题。
- A7：`qstUiPreset` 返回 UnoCSS 兼容 preset，`theme` 仍使用 `generateUnocssTheme`，`preflights` 返回静态主题 CSS；`generateUnocssTheme` 行为不变。
- A8：示例应用接入 Vite 插件与静态 CSS，构建期主题列表由宿主导入；示例构建通过，且无本地存储主题时不产生初始全量运行时注入。
- A9：README、CHANGELOG、测试覆盖上述行为；根构建、包构建、示例构建、类型检查、lint 与新增测试通过；未发布、未提交、未推送。
