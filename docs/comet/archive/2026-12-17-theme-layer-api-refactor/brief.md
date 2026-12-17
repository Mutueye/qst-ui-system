# 目标

对 `@itshixun/qst-ui-system` 做一次 0.4.0 兼容性整理与优化，解决主题样式注入顺序、主题 token 重复定义、按序号切换/持久化易错位、入口混杂和发布产物不完整的问题，并同步 README 与 CHANGELOG。

# 范围

## 主题样式层叠与注入

- `packages/qst-ui-system/src/theme/utils.ts`
  - 生成的完整主题 CSS 默认输出到 `@layer qst-ui-system`，并在顶部声明 `@layer element-plus, qst-ui-system;`，不再依赖运行时把 `<style>` 移到 `<head>` 末尾来保证覆盖顺序。
  - 提供 `cssLayer?: string | false` 选项（默认 `qst-ui-system`）；设为 `false` 时保持未分层的兼容输出。
  - 嵌入 `<style>` 前清理样式字符串中的 `@charset`，避免把 `@charset` 插入样式中间或将非法位置写入 `@layer`。
- `packages/qst-ui-system/src/theme/theme.ts`
  - `autoResetStyleInjection` 保留为兼容兜底能力；启用时同时监听新增的 `<style>` 与 `<link rel="stylesheet">`，并在移动主题样式前做空值保护。
  - 默认启用 CSS layer 时不再默认启动 MutationObserver；`cssLayer: false` 且未显式传入该选项时默认启用自动重置。
  - 重复调用 `initQstTheme` 时复用已有主题 `<style>` 并断开旧 observer，避免重复节点与泄漏。
- `examples/main/src/main.ts`、`examples/main/src/styles/index.scss` 或等价示例入口
  - 如工程侧可行，将 Element Plus 样式放入 `element-plus` layer，验证示例与新默认行为一致。

## Theme API 与默认主题

- `packages/qst-ui-system/src/theme/types.ts`
  - 新增 `ThemeConfigInput`、`DefineThemeOptions` 等类型。
- 新增 `packages/qst-ui-system/src/theme/defineTheme.ts`
  - 导出 `defineTheme({ name, base, light, dark })`。
  - 以 athena 的 light/dark 配置作为内置默认值；先合并 `base`，再合并 `light`/`dark`，输出完整的 10 类 token。
  - 不修改传入对象或默认值。
- `packages/qst-ui-system/src/theme/defaultThemeList.ts`
  - 使用 `defineTheme` 重写默认主题列表，消除 spacing、font-size、component-size 等重复值。
  - 重构后的 `defaultThemeList` 数据结果与原 0.3.15 完全一致。
- `packages/qst-ui-system/src/index.ts`
  - 导出 `defineTheme` 及相关类型。

## 按名称切换与持久化

- `packages/qst-ui-system/src/theme/theme.ts`、`types.ts`
  - 增加 `initialThemeName`、`currentThemeName`，并保留 `initialThemeIndex`、`currentThemeIndex` 作为 `@deprecated` 兼容字段。
  - `setThemeClassByName` 成为主切换入口，切换成功后同步 `currentThemeName` / `currentThemeIndex` 并持久化主题名称。
  - `setThemeClassByIndex` 保留兼容，但内部委托给名称切换，持久化内容只写名称，不写索引。
  - 新增持久化选项：`persistTheme`（默认 `true`）、`themeStorageKey`（默认 `qst-ui-system:theme`）、`themeStorage`（默认 `window.localStorage`，不可用时静默降级）。
  - `initQstTheme` 选择初始主题的优先级：有效持久化名称 > `initialThemeName` > 兼容的 `initialThemeIndex` > 主题列表首项；持久化名称不存在时回退并重写有效名称。
  - 持久化读写需处理无 DOM、隐私模式、存储异常与非法数据。

## UnoCSS 子路径入口

- 新增 `packages/qst-ui-system/src/unocss.ts`，仅导出 `themeForUnocss` 的构建期 API。
- `packages/qst-ui-system/src/index.ts` 移除 `generateUnocssTheme` 等 UnoCSS 导出，运行时 DOM 入口不再混入构建期主题配置代码。
- `packages/qst-ui-system/package.json` 增加 `./unocss` 子路径导出与对应类型声明。
- 更新 `examples/main/unocss.theme.ts` 的导入路径。

## 构建与发布

- `packages/qst-ui-system/rollup.config.cjs`
  - 同时构建 `index` 与 `unocss` 两个入口的 CJS/ESM 产物。
  - 发布未压缩产物和压缩产物，并为全部 JS 产物生成 sourcemap。
  - CJS/ESM 主入口与 `./unocss` 子路径输出稳定的文件名和声明文件。
- `packages/qst-ui-system/package.json`
  - 增加 `exports`、`sideEffects: false`，配置 `main`、`module`、`types` 指向未压缩产物。
  - `files` 包含 `dist`、`README.md`、`CHANGELOG.md`。
  - 版本升级到 `0.4.0`。
- `packages/qst-ui-system/tsconfig.json`
  - 确保声明文件输出到 `dist/` 且 `dist/unocss.d.ts` 可供子路径导出使用。

## 文档与版本记录

- `README.md` 与 `packages/qst-ui-system/README.md`
  - 示例包名改为 `@itshixun/qst-ui-system`。
  - ThemeOption 文档覆盖 `styleTagId`、`autoResetStyleInjection`、`targetEl`，以及新增的 layer、名称切换与持久化字段。
  - 增加 `defineTheme` 用法、按名称切换/持久化说明、`@layer` 与 Element Plus 样式层顺序说明。
  - 增加 token 与 UnoCSS 原子类对照表。
  - UnoCSS 示例改为从 `@itshixun/qst-ui-system/unocss` 导入。
- `CHANGELOG.md` 与 `packages/qst-ui-system/CHANGELOG.md`
  - 记录 0.4.0 的新增、变更、弃用、破坏性变更与迁移说明。

# 非目标

- 不修改 Element Plus 适配变量集合、CSS 变量命名规则或主题颜色算法。
- 不新增 Element UI、Ant Design、Vant、Tailwind、WindiCSS 适配。
- 不引入新的运行时依赖，不改变 `color2k` 外部依赖。
- 不发布 npm 包，不创建 PR，不进行远程推送。
- 不重构主题编辑器 UI 交互（示例仅做必要的导入/兼容适配）。

# 关键决定

- `defineTheme` 的默认值来自 athena 主题，保证任意 `defineTheme` 调用输出完整 10 类 token；`base` 同时作用于 light/dark，模式字段覆盖对应模式。
- CSS layer 默认名称为 `qst-ui-system`，并声明 `element-plus` 在前。文档明确要求使用 layer 时将 Element Plus CSS 放入 `element-plus` 层；需要旧行为时设置 `cssLayer: false`。
- 持久化只保存主题名称，不保存索引；兼容 API 继续可用，但持久化和 `currentThemeName` 是名称驱动的。
- `generateUnocssTheme` 不再从包根导出，统一从 `@itshixun/qst-ui-system/unocss` 导入。
- 包入口默认指向未压缩产物，同时继续发布 `.min.js`，所有产物附带 sourcemap。

# 验收示例

- A1：默认生成的样式包含 `@layer element-plus, qst-ui-system;` 与 `@layer qst-ui-system { ... }`，禁用 layer 时输出未分层 CSS；启用自动注入时新增 `<style>` 或 `<link rel="stylesheet">` 都能将主题样式移动到末尾。
- A2：调用 `defineTheme({ name, base, light, dark })` 只写差异字段即可得到完整 10 类 token，`base` 被两种模式继承、模式字段覆盖对应项；重构后的默认主题列表与原数据一致。
- A3：切换主题按名称完成并持久化名称，即使调整主题列表顺序，刷新后仍选择同一名称的主题；旧 index 字段/函数仍可兼容调用，但不会持久化索引。
- A4：`@itshixun/qst-ui-system` 根入口不再导出 `generateUnocssTheme`，`@itshixun/qst-ui-system/unocss` 可正常导入运行时与本子路径对应类型。
- A5：`package.json` 具备 `exports`、`sideEffects`、`0.4.0` 版本；构建产出未压缩/压缩 CJS+ESM、`.d.ts` 与 `.map`，`npm pack --dry-run` 包含这些文件。
- A6：两份 README 包含正确包名、完整 ThemeOption 字段、defineTheme/持久化/@layer/UnoCSS 新入口、token 与原子类对照表；两份 CHANGELOG 记录 0.4.0。
- A7：根目录 `pnpm build`、主题库 ESLint 检查、示例 `pnpm build:example` 通过；核心 API 通过临时运行时验证脚本验证。
