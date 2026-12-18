# 目标

将 `@itshixun/qst-ui-system` 生成的 normalize/reset 样式从 `qst-ui-system` 层拆出到独立的 `qst-ui-normalize` 层，并保证该层在库声明的层顺序中优先级最低，避免 normalize 规则覆盖 Element Plus 等组件库样式，同时让宿主未分层样式和位于其后的宿主层样式可以覆盖 normalize。恢复提交 `0a51dfc` 中从 normalize 删除的选择器重置规则。同步将包版本升级到 `0.4.2`，并更新 README 与 CHANGELOG。

# 范围

## 目录结构

- `packages/qst-ui-system/src/styles/scss/normalize.scss`、`packages/qst-ui-system/src/styles/css/normalize.css`
  - 恢复提交 `0a51dfc` 从 normalize 中删除的选择器列表（`body div`、`span`、`object`、`iframe`、`abbr`、`address`、`cite`、`code`、`del`、`dfn`、`em`、`img`、`ins`、`kbd`、`q`、`samp`、`small`、`strong`、`var`、`b`、`i`、`fieldset`、`form`、`label`、`legend`、`table`、`caption`、`tbody`、`tfoot`、`thead`、`tr`、`th`、`td`、`article`、`aside`、`figure`、`footer`、`header`、`menu`、`nav`、`section`、`time`、`mark`、`audio`、`video`、`details`、`summary`）的 `padding`、`margin`、`vertical-align`、`background`、`border` 重置规则。
  - 只修改 scss 源文件，`normalize.css` 由 sass 编译生成。
- `packages/qst-ui-system/src/theme/utils.ts`
  - 新增 normalize 独立层常量（`DEFAULT_NORMALIZE_CSS_LAYER = 'qst-ui-normalize'`），拆分 normalize 样式与 Element Plus 覆盖样式。
  - `generateThemeCss` / `generateThemeStyles` 输出 `@layer qst-ui-normalize, element-plus, <cssLayer>;`，将 normalize 包裹在 `@layer qst-ui-normalize`，将 Element Plus 覆盖、主题基础规则与主题变量保留在 `@layer <cssLayer>`。
  - 保持 `cssLayer: false` 的未分层兼容输出；`cssReset: false` 时不输出 normalize 层及 normalize 规则；自定义 `cssLayer` 仍作为主题层名称。
  - `wrapThemeStyles` 支持传入 normalize 样式并保持旧调用兼容；`generateResetStyles` 继续返回未分层的 normalize + Element Plus 覆盖 + 主题基础规则组合。
- `packages/qst-ui-system/src/generator.ts`
  - 导出新增的 normalize 层常量，保持现有 generator 导出兼容。
- `packages/qst-ui-system/package.json`
  - 将包版本号从 `0.4.1` 升级到 `0.4.2`。
- `examples/main/src/styles/vendor.css`
  - 将宿主层顺序声明更新为 `@layer qst-ui-normalize, element-plus, qst-ui-system;`，确保 normalize 位于 Element Plus 之下、主题层位于 Element Plus 之上。
- `examples/main/test/static-theme-css.test.ts`
  - 增加生成 CSS 的分层结构测试，覆盖默认层序、normalize 独立层、恢复的选择器规则仍位于 normalize 层、覆盖与变量仍位于主题层、自定义层名、`cssReset: false`、`cssLayer: false`，以及 Vite、CLI、UnoCSS 输出。
- `README.md`、`packages/qst-ui-system/README.md`、`CHANGELOG.md`、`packages/qst-ui-system/CHANGELOG.md`
  - 更新 layer 顺序、宿主接入示例与迁移说明，记录 `0.4.2` 的 normalize 独立层行为变化与恢复的 normalize 选择器规则。

## 验证

- 检查生成的 CSS 中层声明和块结构：normalize 规则只在 `qst-ui-normalize` 层，Element Plus 覆盖与主题变量只在 `qst-ui-system`（或自定义主题层）中。
- 检查宿主示例的层顺序声明先于 Element Plus 导入，且宿主未分层样式可以覆盖 normalize。
- 运行包构建、示例测试、示例类型检查与构建、相关 lint 检查。

# 非目标

- 除恢复提交 `0a51dfc` 删除的 normalize 选择器外，不修改 normalize 其他规则内容或新增重置规则。
- 不修改 Element Plus 覆盖规则、主题 token 数据、主题变量生成逻辑或颜色算法。
- 不改变 `cssLayer: false` 的未分层兼容模式，也不强制已显式关闭分层的宿主启用 layer。
- 不新增依赖，不发布 npm，不推送远程，不创建 PR。
- 不承诺在 CSS 规范之外保证“任意声明顺序的宿主层都低于 normalize”；宿主需在首次层顺序声明中将 `qst-ui-normalize` 放在最前，未分层样式天然覆盖所有分层样式。

# 关键决定

- normalize 层名称采用 `qst-ui-normalize`，避免与宿主可能已有的 `normalize` 层冲突。
- 库生成 CSS 的层顺序声明为 `@layer qst-ui-normalize, element-plus, <cssLayer>;`；`<cssLayer>` 默认 `qst-ui-system`。
- normalize 独立层只包含 normalize/reset 样式；Element Plus 覆盖、主题基础规则和主题变量仍在主题层，保证主题层继续覆盖 Element Plus。
- `cssReset: false` 时不输出 normalize 层及规则；`cssLayer: false` 时保持全部样式未分层。
- 宿主接入示例与 README 明确要求：在最早的层顺序声明中将 `qst-ui-normalize` 放在 Element Plus 与宿主层之前；未分层宿主样式优先级始终高于任何分层样式，位于 `qst-ui-normalize` 之后的宿主层也可以覆盖 normalize。
- 恢复提交 `0a51dfc` 删除的 normalize 选择器重置规则，并统一置于 `qst-ui-normalize` 最低层；不恢复该提交中与主题挂载、`border-solid` 相关的其他变更。
- 包版本号升级到 `0.4.2`，README 与 CHANGELOG 同步记录本次变更。

# 验收示例

- A1：默认 `generateThemeCss` / `generateThemeStyles` 输出 `@layer qst-ui-normalize, element-plus, qst-ui-system;`，normalize 规则位于 `@layer qst-ui-normalize` 内，且不出现在 `@layer qst-ui-system` 内。
- A2：Element Plus 覆盖规则与主题变量仍位于 `@layer qst-ui-system`，层顺序中 `qst-ui-system` 晚于 `element-plus`，因此主题覆盖仍能覆盖 Element Plus，而 normalize 不再覆盖 Element Plus。
- A3：`cssLayer` 为自定义名称时输出 `@layer qst-ui-normalize, element-plus, <自定义层>;`，normalize 仍独立在最底层，自定义层仍承载覆盖与变量。
- A4：`cssLayer: false` 输出无 `@layer` 的兼容 CSS，包含 normalize、Element Plus 覆盖与主题变量；`cssReset: false` 不输出 `qst-ui-normalize` 层及 normalize 规则，仍输出 Element Plus 覆盖与主题变量层。
- A5：`generateResetStyles` 仍返回未分层的 normalize + Element Plus 覆盖 + 主题基础规则组合；`wrapThemeStyles` 旧调用方式保持兼容。
- A6：Vite 虚拟 CSS、CLI、UnoCSS preset 与运行时注入使用同一分层结果；静态模式变量注入不重复输出 normalize。
- A7：示例 `vendor.css` 与 README 将 `qst-ui-normalize` 放在层顺序声明最前；文档说明未分层样式和位于其后的宿主层可覆盖 normalize，并提示宿主必须在首次层声明中前置 `qst-ui-normalize`。
- A8：相关测试、包构建、示例构建/类型检查与 lint 通过；未发布、未提交、未推送。
- A9：`packages/qst-ui-system/package.json` 版本号为 `0.4.2`；根目录与包内 README、CHANGELOG 已更新本次 normalize 分层、恢复规则与版本说明。
- A10：`normalize.scss` 与编译后的 `normalize.css` 恢复提交 `0a51dfc` 删除的 `body div`、`span` 等选择器重置规则；生成 CSS 中这些规则位于 `qst-ui-normalize` 层且不进入 `qst-ui-system` 层，相关测试与构建通过。
