# 目标

定位 `qst-ui-system` 增加 CSS layer 分层后，`examples/main` 切换夜间模式时仅文字变为夜间色、背景色不变的根因；明确问题归属，并在示例项目修复主题类与夜间模式类挂载节点不一致的问题，同时确认 `@itshixun/qst-ui-system` 包本身无需修改。

# 根因分析

## 现象复现

在 `examples/main` 当前实现中：

- `examples/main/src/store/theme.ts` 通过 `initQstTheme({ targetEl: document.body, styleMode: 'static' })` 将 `.qst-theme` 与主题名类（如 `.purple`）挂到 `<body>`。
- `examples/main/src/componsables/useToggleDayNight.ts` 使用 VueUse `useDark()`，默认将 `.dark` 挂到 `<html>`。
- `packages/qst-ui-system/src/theme/utils.ts` 的 `generateThemeVariableStyles()` 生成的深色变量选择器只有 `.purple.dark`、`.purple .--el-dark`、`.--el-dark .purple`，不包含 `html.dark .purple` 或 `.dark .purple`。因此 `<html class="dark">` 与 `<body class="qst-theme purple">` 组合不会命中 purple 的 dark 变量块，body 仍命中 `.purple` 的 light 变量块。
- `bg-bg`、`bg-bg-page`、`bg-bg-secondary` 等 UnoCSS 原子类分别读取 `var(--el-bg-color)`、`var(--el-bg-color-page)`、`var(--el-bg-color-secondary)`，所以布局背景继续使用紫色主题的 light 值（如 `#ffffff`、`#F6F5F7`、`#F2F1F3`）。
- `examples/main/src/styles/index.scss` 在 `:root` 上应用 `color-text-primary`；`<html class="dark">` 同时使 Element Plus 的 dark css-vars 在 `element-plus` layer 生效，`<html>` 的 `--el-text-color-primary` 变为 `#E5EAF3`，其文字颜色会继承到 body 及后代。未显式设置文字色的元素随继承变为夜间色，而使用 body 上 light 变量的背景原子类保持亮色，形成“仅文字变夜、背景不变”的视觉结果。

复现时 computed style：

- `html.dark`：`--el-bg-color: #141414`，`--el-text-color-primary: #E5EAF3`。
- `body.qst-theme.purple`：`--el-bg-color: #ffffff`，`--el-bg-color-page: #F6F5F7`，`--el-bg-color-secondary: #F2F1F3`，`--el-text-color-primary: #131b26`。
- `.bg-bg` 实际背景为 `rgb(255, 255, 255)`，`.bg-bg-page` 为 `rgb(246, 245, 247)`。

## 归属结论

这是 `examples/main` 的集成挂载问题，不是 `qst-ui-system` 包缺陷，也并非 `@layer` 分层本身引入：

- 包 README 推荐通过 `targetEl: document.documentElement` 配置主题目标节点，并推荐使用 `toggleDayNightMode()`；该 API 会把 `.dark` 与主题类应用到同一目标元素。
- 示例绕过包 API，改用 VueUse `useDark()` 管理 `<html>` 的 `.dark`，同时把主题类挂到 `<body>`，造成主题变量和模式类分离。
- 当主题类与暗色类位于同一元素（`html.qst-theme.purple.dark`）时，`.purple.dark` 正确命中，背景与文字变量均切换为 purple dark 值。

# 范围

## 示例应用修复

- `examples/main/src/store/theme.ts`：将 `targetEl` 从 `document.body` 改为 `document.documentElement`，让 `.dark`、`.qst-theme`、主题名类与 `:root` 变量位于同一节点；保留 `styleMode: 'static'`、持久化与动态主题列表逻辑。
- `examples/main/src/modules/themeEditor/views/composables/useThemeConfigList.ts` 与 `examples/main/src/modules/themeEditor/views/components/perviewer/MainColorPreview.vue`：更新“demo 中为 document.body”的注释为实际挂载节点，读取逻辑继续以 `currentThemeOption.targetEl` 为准。
- 在 `examples/main/test/` 增加或扩展测试，验证示例初始化后主题类挂载在 `document.documentElement`，并将其与 `useDark()` 的 `html.dark` 语义保持一致；必要时补充生成 CSS 选择器断言。

## 验证

- 在夜间模式下验证 `--el-bg-color`、`--el-bg-color-page`、`--el-bg-color-secondary`、`--el-text-color-primary` 均命中 purple dark 值，`bg-bg`/`bg-bg-page` 背景实际变为暗色；切回日间模式后恢复 light 值。
- 运行示例类型检查、构建与相关 Vitest 测试。

# 非目标

- 不修改 `packages/qst-ui-system` 的源码、主题 token、API 或默认主题数据。
- 不为 `qst-ui-system` 增加 `.dark .themeName` 兼容选择器（如未来需要支持“主题类在 body、dark 类在 html”的宿主组合，可作为独立需求另行评估）。
- 不调整 CSS layer 名称、顺序或 Element Plus layer 约定。
- 不新增依赖，不发布 npm、不推送远程、不创建 PR。

# 关键决定

- 采用示例侧对齐挂载节点：`targetEl = document.documentElement`，与 VueUse `useDark()` 的默认目标及 Element Plus `html.dark` 保持一致。
- 不采用“仅把 `useDark` 选择器改为 body”的替代方案，因为 Element Plus dark css-vars 依赖 `html.dark`，拆分管理会增加复杂度。
- `qst-ui-system` 保持现有行为；当前修复不触碰包代码。

# 验收示例

- A1：根因结论已基于源码与运行时 computed style 证实：主题类挂载在 `document.body`、`.dark` 挂载在 `<html>`，导致 purple dark 变量块未命中、背景变量仍为 light 值；分层不是根因。
- A2：明确归属为 `examples/main` 集成问题，`qst-ui-system` 包无需修改；理由与包推荐 `targetEl: document.documentElement` / `toggleDayNightMode()` 一致。
- A3：`examples/main` 初始化主题时将主题类挂载到 `document.documentElement`，不再挂载到 `document.body`；持久化和主题切换行为保持正常。
- A4：日/夜模式切换时，背景与文字 CSS 变量同时切换为 purple 对应模式的色值，`bg-bg`、`bg-bg-page`、`bg-bg-secondary` 实际背景色从 light 切换到 dark 并可恢复。
- A5：示例类型检查、构建与相关测试通过；包代码未被修改。
