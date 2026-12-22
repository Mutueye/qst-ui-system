# 目标

修复 qst-ui-system 局部 light/dark 模式下默认文字颜色不随局部模式切换的问题。全局为 light 时，局部元素通过 `--el-dark` 或 `athena dark` / `athena --el-dark` 固定为 dark 后，未显式设置 `color` 的元素及后代默认文字颜色应使用当前局部 dark 的 `--el-text-color-primary`，与全局 dark 模式一致；全局 dark 下局部 `--el-light` / `athena light` 保持对称行为。

根因：`generateThemeVariableStyles` 只在主题与局部模式作用域声明 CSS 变量和 `color-scheme`，没有在这些作用域重新声明默认 `color`。示例应用在 `:root` 上设置 `color: var(--el-text-color-primary)`，该 `color` 会在根节点按 light 变量计算后以计算值继承；后代即使将 `--el-text-color-primary` 覆盖为 dark 值，继承到的 `color` 仍是 light 色。headless Chrome 复现结果：`html.qst-theme.athena` 下 `.--el-dark` 的 `--el-text-color-primary` 为 `#ffffff`，但该元素和子元素的 computed `color` 仍为 `rgb(19, 27, 38)`；全局 `.athena.dark` 下同一元素 computed `color` 为 `rgb(255, 255, 255)`。

同时将 `@itshixun/qst-ui-system` 升级至 `0.5.1`，把 `0.5.0` 之后的仓库修改写入 CHANGELOG，并同步更新包 README 的局部 light/dark 模式说明。

# 范围

## 修改范围

- `packages/qst-ui-system/src/theme/utils.ts`：在主题与局部模式作用域的变量输出中补充低优先级默认文字颜色规则，使用当前作用域的 `${namespace}-text-color-primary`，覆盖现有主题与局部模式选择器的同元素、后代、祖先组合。
- `examples/main/test/static-theme-css.test.ts`：增加局部模式默认文字颜色 CSS 结构回归测试，覆盖 `--el-dark`、`athena dark`、`athena --el-dark`、局部 light 对称行为、自定义 namespace 和显式颜色样式优先级。
- `packages/qst-ui-system/README.md` 与根目录 `README.md`：同步补充局部 light/dark 模式下默认文字颜色随模式切换、显式颜色样式优先的说明。
- `packages/qst-ui-system/package.json`：版本从 `0.5.0` 升级至 `0.5.1`。
- `packages/qst-ui-system/CHANGELOG.md` 与根目录 `CHANGELOG.md`：新增 `0.5.1` 记录，写入 `0.5.0` 之后的所有仓库修改，包括局部模式派生变量修复、局部模式默认字色修复、示例主题编辑器字色规范化、版本升级与 README 更新。

## 目录结构

### 修改

- `packages/qst-ui-system/src/theme/utils.ts`：主题变量与局部模式默认字色规则生成。
- `examples/main/test/static-theme-css.test.ts`：默认字色规则与选择器回归测试。
- `packages/qst-ui-system/README.md`、`README.md`：局部模式默认字色行为文档同步。
- `packages/qst-ui-system/package.json`：升级版本至 `0.5.1`。
- `packages/qst-ui-system/CHANGELOG.md`、`CHANGELOG.md`：补充 `0.5.1` 版本记录并保持两份 CHANGELOG 一致。

### 明确不修改

- `examples/main/src/**`：本次不改示例应用业务代码、主题编辑器 UI 或 `:root` 默认样式；仅在 CHANGELOG 记录 `0.5.0` 之后已发生的示例字色规范化。
- `packages/qst-ui-system/src/styles/scss/**` 与 `src/styles/css/**`：不改样式源规则或编译产物。
- `packages/qst-ui-system/dist/**`：不提交构建产物。
- 不新增主题 token、不改变主题配置结构、CSS layer 名称或静态 CSS 生成 API。
- 不执行 npm 发布、Git 提交、推送或 PR。

# 关键决定

- 默认字色必须声明在局部模式作用域本身，使直接声明覆盖从根节点继承的已计算 `color`；只修改示例应用的 `:root` 样式无法让后代重新计算继承色。
- 默认字色使用低优先级选择器（`:where(...)` 包裹现有模式选择器），确保未显式设置颜色的元素获得当前模式主字色，同时显式工具类、内联样式或自定义颜色 class 仍可覆盖。
- 复用现有主题/局部模式选择器生成逻辑，保持 `--el-dark`、`--el-light`、`themeName dark`、`themeName light`、同元素/后代/祖先组合以及自定义 namespace 行为一致。
- 不把默认字色写入高优先级变量块，避免覆盖组件或业务显式颜色，也避免依赖示例应用的根节点样式。
- `0.5.1` CHANGELOG 同时记录 `0.5.0` 之后的包功能修复和示例字色规范化；根目录与包内 CHANGELOG 保持内容一致。

# 非目标

- 不修改 Element Plus 源码或升级 Element Plus。
- 不新增示例应用的主题编辑器控件或局部模式演示界面。
- 不改变全局 light/dark 变量值、主题色色阶、派生变量重声明逻辑或 `toggleDayNightMode` 的 class 操作语义。
- 不处理没有主题作用域的孤立 `--el-dark` / `--el-light` 元素。
- 不执行 npm 发布、Git 提交、推送或 PR。

# 验收示例

- A1：全局 light 主题下，局部元素使用 `--el-dark`（包括 `.themeName .--el-dark`、`.themeName.--el-dark`、`.--el-dark .themeName` 组合）且自身或后代未显式设置颜色时，默认文字颜色解析为当前主题 dark 模式的 `--el-text-color-primary`，与全局 `themeName dark` 一致。
- A2：全局 light 主题下，局部元素使用 `athena dark` 或 `athena --el-dark` 等同时带主题类与 dark 模式类时，未显式设置颜色的文字使用 dark 主字色；全局 dark 主题下 `--el-light` / `athena light` 对称恢复 light 主字色。
- A3：局部模式默认字色规则不覆盖显式颜色样式（例如 `color-text-secondary` 工具类、内联 `style="color: ..."` 或自定义颜色 class），并保持现有全局主题、局部派生变量、`color-scheme` 与自定义 namespace 行为不变。
- A4：`generateThemeVariableStyles` / `generateThemeCss` 输出对应默认字色规则，README 记录局部模式默认字色行为；`packages/qst-ui-system` 构建与类型检查、`examples/main` 测试与构建、lint/format 检查通过，并用 headless Chrome 验证局部 dark/light 的计算样式。
- A5：`packages/qst-ui-system/package.json` 版本为 `0.5.1`；根目录与包内 `CHANGELOG.md` 均新增 `0.5.1` 记录，完整覆盖 `0.5.0` 之后的仓库修改（局部模式派生变量修复、局部模式默认字色修复、示例字色规范化、版本升级与 README 更新），且两份 CHANGELOG 内容一致。
