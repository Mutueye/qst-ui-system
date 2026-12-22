# 目标

修复 qst-ui-system 局部 light/dark 模式在 Element Plus 派生变量上的失效问题，使 `--el-dark` / `--el-light` 与主题类组合的局部作用域获得完整且可重新计算的组件变量，而不是只覆盖原始 token 后继承根节点已经计算出的 light 派生值。

根因：`generateThemeVariableStyles` 会在局部作用域重写 `--el-fill-color-light` 等基础 token，但 `override_element_plus.scss` 生成的 `--el-disabled-bg-color`、`--el-disabled-text-color`、`--el-border` 等派生变量只替换到主题根选择器（`.qst-theme` / `.themeName`），未在 `.--el-dark` / `.--el-light` 局部作用域重声明。CSS 自定义属性在声明元素上完成 `var()` 计算后继承；因此局部 `--el-dark` 下 Element Plus pagination 读取的 `--el-disabled-bg-color` 仍是从全局 light 根节点继承的 `#f5f7fa`，而 `.athena.dark` 因命中 `.athena` 覆盖块重新计算为 `#1f2733`。

复现证据（headless Chrome + Element Plus 2.14.10 `index.css` + 生成的 athena 主题 CSS）：

- `html.qst-theme.athena`（全局 light）+ 后代 `.--el-dark`：`--el-fill-color-light` 为 `#1f2733`，但 `--el-disabled-bg-color` 仍为 `#f5f7fa`，`.el-pagination.is-background .btn-prev:disabled` 背景为 `rgb(245, 247, 250)`。
- 同一页面 + 后代 `.athena.dark`：`--el-disabled-bg-color` 为 `#1f2733`，禁用按钮背景为 `rgb(31, 39, 51)`。

# 范围

## 修改范围

- `packages/qst-ui-system/src/theme/utils.ts`：统一主题与局部模式选择器生成；将 Element Plus 覆盖块中的派生变量同步声明到局部 `--el-dark` / `--el-light` 作用域；补齐同元素 `themeName --el-dark` / `themeName --el-light` 变量选择器；保持现有全局主题与 `.dark` 行为。
- `examples/main/test/static-theme-css.test.ts`：增加局部模式 CSS 结构回归测试，断言局部 dark/light 作用域包含派生变量重声明与正确的变量选择器。
- `packages/qst-ui-system/README.md`：补充局部 light/dark 模式使用说明。

## 目录结构

### 修改

- `packages/qst-ui-system/src/theme/utils.ts`：主题变量块与 Element Plus 覆盖块的选择器生成逻辑。
- `examples/main/test/static-theme-css.test.ts`：局部 light/dark 模式 CSS 回归测试。
- `packages/qst-ui-system/README.md`：补充 `--el-dark` / `--el-light` 局部模式说明。

### 明确不修改

- `packages/qst-ui-system/src/styles/scss/override_element_plus.scss` 与 `packages/qst-ui-system/src/styles/css/**`：不改样式源规则或编译产物，本次通过选择器生成逻辑修复。
- `examples/main/src/**`：不改示例应用业务代码或主题编辑器 UI。
- `packages/qst-ui-system/dist/**`：不提交构建产物。
- 不改版本号，不执行发布、Git 提交、推送或 PR。

# 关键决定

- 不针对 pagination 打补丁，而是在所有主题/局部模式作用域重声明派生变量，解决同类 Element Plus 组件（disabled、border、menu、loading 等）在局部模式下的继承失效。
- 局部模式选择器覆盖三类组合：主题祖先 + 后代 `.--el-dark`/`.--el-light`；局部模式祖先 + 主题后代；同一元素同时带主题类与 `.--el-dark`/`.--el-light`。
- 保留 `.themeName.dark`、`.themeName .--el-dark`、`.--el-dark .themeName` 与 `.dark .themeName` 等现有全局行为；不改变 `toggleDayNightMode` 的 class 操作语义。
- 自定义 namespace 时局部模式类名沿用现有 `${namespace}-${mode}` 规则，例如 `--foo` 对应 `.--foo-dark` / `.--foo-light`。

# 非目标

- 不新增主题 token、不改变主题配置结构或 `defineTheme` 行为。
- 不修改 Element Plus 源码或升级 Element Plus。
- 不新增示例应用的主题编辑器 UI 控件。
- 不改变 CSS layer 名称、顺序或静态 CSS 生成 API。

# 验收示例

- A1：全局 light 主题下，对后代元素添加 `--el-dark` 或同时添加主题类与 `--el-dark` 时，该局部作用域内的 Element Plus 派生变量（包括 `--el-disabled-bg-color`、`--el-disabled-text-color`、`--el-disabled-border-color`、`--el-border-color-hover`、`--el-border`、`--el-svg-monochrome-grey` 及菜单/加载等引用主题 token 的覆盖变量）按 dark token 重新计算；pagination 禁用“上一页”背景与 `themeName dark` 一致，为 dark `--el-fill-color-light`（默认 athena 为 `#1f2733`）。
- A2：全局 dark 主题下，对后代元素添加 `--el-light` 或同时添加主题类与 `--el-light` 时，局部作用域内派生变量按 light token 重新计算，pagination 禁用背景恢复 light `--el-fill-color-light`（默认 athena 为 `#f5f7fa`）。
- A3：生成的变量 CSS 支持同元素 `themeName --el-dark` / `themeName --el-light` 组合，并保持 `.themeName.dark`、`.themeName .--el-dark`、`.--el-dark .themeName` 等现有选择器行为；自定义 namespace 生成对应的 `.--<namespace>-dark` / `.--<namespace>-light` 局部选择器。
- A4：新增回归测试验证局部模式选择器与派生变量重声明，`examples/main` 测试通过；用真实浏览器确认 `--el-dark` 与 `athena dark` 的 pagination 禁用背景一致。
