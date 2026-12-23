# 目标

在 `/examples/main` 主题编辑器中，利用 qst-ui-system 已支持的局部 light/dark 模式，把颜色类配置拆成 Light、Dark 两个同时可见的编辑区域，使同一个颜色 token 可以分别设置 light/dark 两套值；颜色无关配置继续作为第三部分跟随全局 light/dark 模式。预览区按顺序同时展示 Light、Dark 两套完整预览，便于对比主题色与背景色在两种模式下的对比度。

当前库已支持通过主题类组合（如 `athena dark`）或局部模式类（`--el-dark` / `--el-light`）指定局部模式，并已覆盖派生变量与默认文字颜色；本次保留并复用该能力，不重复实现库端局部模式逻辑。

# 范围

## 目录结构

### 新建

- `examples/main/src/modules/themeEditor/views/composables/useThemeMode.ts` — 提供主题编辑器的局部模式注入 key 与读取 helper。
- `examples/main/src/modules/themeEditor/views/components/ThemeModeScope.vue` — 为子树添加 `--el-light` / `--el-dark` 局部模式类、局部背景，并向下注入当前模式。
- `examples/main/test/theme-editor-light-dark.test.ts` — 主题编辑器模式拆分、颜色值更新、预览取值与局部模式注入的回归测试。

### 修改

- `examples/main/src/modules/themeEditor/views/ThemeEditor.vue` — 同一个编辑 `el-scrollbar` 内按 Light、Dark、颜色无关三部分组织内容；预览 `el-scrollbar` 内按 Light、Dark 顺序渲染两套完整预览。
- `examples/main/src/modules/themeEditor/views/components/editor/EditorSection.vue` — 颜色字段按注入的局部模式读取和写入对应模式；颜色无关字段跟随全局模式并同步 light/dark 配置。
- `examples/main/src/modules/themeEditor/views/components/editor/ValueEditor.vue` — 外部值变化时同步编辑输入，保证全局模式切换后非颜色字段显示当前值。
- `examples/main/src/modules/themeEditor/views/composables/useThemeConfigList.ts` — 支持从注入的局部模式或全局模式解析 token 列表与值。
- `examples/main/src/modules/themeEditor/views/components/perviewer/MainColorPreview.vue` — 按注入模式读取主题色及 19 级派生色值，不再只读全局根节点计算值。
- `examples/main/src/utils/theme/themeManager.ts` — 增加编辑器分类分组、主题 CSS 变量映射与按模式更新 token 的纯函数，供编辑器和测试复用。

### 明确不修改

- `packages/qst-ui-system/src/**`：复用现有局部 light/dark 模式 CSS 与 API，不新增或改写库端选择器逻辑。
- `examples/main/src/modules/themeEditor/views/components/perviewer/` 下除 `MainColorPreview.vue` 外的预览组件：通过注入模式自动获得正确变量值，不逐个增加模式 props。
- 不改变主题数据结构、持久化格式、导出 JSON 格式或默认主题 token。

# 关键决定

- 颜色类分类包括主题色、文字色、背景色、边框色、填充色、自定义附加色；在同一个编辑 `el-scrollbar` 内先渲染 `--el-light` 局部作用域的 Light 区域，再渲染 `--el-dark` 局部作用域的 Dark 区域，两者同时存在，不依赖全局模式切换。
- 颜色字段的读取和写入都限定在所属局部模式：修改 Light 区域的 `primary` 只更新 `config.light.color.primary`，修改 Dark 区域只更新 `config.dark.color.primary`，互不覆盖；编辑后立即重新注入主题变量。
- 圆角、间距、字号、组件大小属于颜色无关字段，放在同一 `el-scrollbar` 的第三部分，不包裹局部模式类，显示值跟随全局 `dayNightMode`；编辑时同步写入 light/dark 两套配置，保持字段与模式无关。
- 预览区按 Light、Dark 顺序渲染两套完整预览，分别包裹 `ThemeModeScope`，使主题色、文字色、背景色、边框色、填充色、附加色和综合组件示例都在对应局部模式下呈现；预览取值按当前作用域模式从主题配置生成，避免局部 dark 预览仍显示全局 light 值。
- 局部模式类使用库已支持的 `--el-light` / `--el-dark`；主题名类仍由全局 `initQstTheme` 挂载，局部作用域位于主题作用域内部，符合库端 `.themeName .--el-dark` 选择器约束。

# 非目标

- 不修改 qst-ui-system 主题库的局部模式 API、CSS 生成规则、派生变量或默认字色规则。
- 不新增主题 token、不改变 `defineTheme`、`defaultThemeList` 或 JSON 导出结构。
- 不把颜色无关字段拆成 Light/Dark 两份，也不让颜色字段继续同步 light/dark 两套值。
- 不新增全局主题切换控件、不改变现有全局日/夜模式切换行为。
- 不处理局部模式弹层（如 Element Plus teleport 到 body 的 popover/dialog）脱离局部作用域的问题。

# 验收示例

- A1：`/examples/main` 主题编辑器编辑区在同一个 `el-scrollbar` 内按顺序出现 Light 模式颜色区、Dark 模式颜色区、颜色无关字段区；Light/Dark 区域分别带 `--el-light` / `--el-dark` 局部模式类，且不受全局 light/dark 模式影响同时存在。
- A2：颜色分类（主题色、文字色、背景色、边框色、填充色、自定义附加色）在 Light 和 Dark 区域都展示对应模式字段；修改 Light 区域 `primary` 只改变 light 配置，修改 Dark 区域 `primary` 只改变 dark 配置，另一模式值保持不变，编辑后页面主题变量立即更新。
- A3：颜色无关字段（圆角、间距、字号、组件大小）位于第三部分，不包裹局部模式类，显示值跟随全局 `dayNightMode`；编辑时同步更新 light/dark 两套配置。
- A4：预览区在同一个 `el-scrollbar` 内先展示 Light 完整预览，再展示 Dark 完整预览；两套预览分别处于 `--el-light` / `--el-dark` 局部作用域，主题色色阶、文字色、背景色、边框色、填充色、附加色及综合组件示例的显示值和实际样式均对应当前预览模式。
- A5：复用并验证 qst-ui-system 现有 `athena dark` / `--el-dark` / `--el-light` 局部模式能力；新增测试覆盖分类拆分、颜色按模式写入、非颜色字段同步和预览变量解析；`pnpm build`、`examples/main` 的 `pnpm build:example` 与 `pnpm test`、根目录 `pnpm lint` 通过。
