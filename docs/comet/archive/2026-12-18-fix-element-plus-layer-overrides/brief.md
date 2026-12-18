# 目标

修复 `@itshixun/qst-ui-system` 的 Element Plus 覆盖样式在启用 CSS layer（层顺序为 `element-plus` 在前、`qst-ui-system` 在后）后引发的状态与变体样式回归。重点是禁用按钮在鼠标按下/聚焦时不再出现 Element Plus 原生样式本不应有的高亮效果，并系统性排查 `override_element_plus.scss` 中因层优先级变化而抢占 Element Plus 状态规则的同类问题。

# 范围

## 现状与根因

- 当前 `packages/qst-ui-system/src/styles/scss/override_element_plus.scss` 生成的 Element Plus 覆盖样式被放入优先级高于 `element-plus` 的 `qst-ui-system` 层。
- 分层前，同一属性在未分层 CSS 中按特异度和加载顺序竞争；分层后，`qst-ui-system` 层内任何同属性声明都会覆盖 `element-plus` 层内更具体的状态/变体规则。
- 按钮上的 `.el-button:focus`、`.el-button:active`、`.el-button.is-link:focus`、`.el-button.is-text:active`、`.el-button.is-text:not(.is-disabled).is-has-bg:focus` 及 `.is-link` 直接颜色覆盖，会压过 Element Plus 的 `.is-disabled`、`:hover`、`:active`、`.is-link`、`.is-text`、`.is-plain` 等状态规则，导致禁用态按钮在按下/聚焦时出现异常高亮，并破坏按钮其他交互状态。
- `.el-button` 的高度/内边距规则会压过 Element Plus `.el-button.is-link` 的 `height:auto` 和 `.el-button.is-circle` 各尺寸的内边距规则。
- `.el-form-item__label` 的高度/行高规则会压过 Element Plus `.el-form--label-top .el-form-item .el-form-item__label` 的 `height:auto` 与按尺寸定义的 `line-height`，破坏顶部标签布局。
- 已对照仓库使用的 Element Plus 2.6.3 `theme-chalk` 样式核对 `override_element_plus.scss` 的其余直接属性覆盖；输入框尺寸字号、选择器 wrapper 尺寸字号、radio/checkbox/switch 高度、radio-button/checkbox-button inner 布局尺寸、dialog header 边距、collapse 变量与 divider 字号均未发现同类的状态/变体规则冲突。
- 既有 `pnpm --dir packages/qst-ui-system lint:style:check` 基线已存在错误：`normalize.scss` 4 个、`override_element_plus.scss` 83 个（主要为 Element Plus BEM 类名 `selector-class-pattern` 与既有空行/注释规则）。用户明确选择保持 A6 不变并扩大本次范围修复该 stylelint 基线，使 `lint:style:check` 整体通过。

## 目录结构

### 修改

- `packages/qst-ui-system/src/styles/scss/override_element_plus.scss`
  - 移除按钮上的旧 `:focus`/`:active` 及 link/text/has-bg 直接颜色覆盖，让 Element Plus 自行处理按钮交互与禁用状态，主题颜色仍通过 qst 层变量生效。
  - 将普通按钮的高度和内边距覆盖限定为不匹配 `.is-link`/`.is-circle`，保留 Element Plus 链接按钮的 `height:auto` 与内边距、圆形按钮的尺寸内边距；普通按钮仍按 `--el-component-size*` 和主题间距调整，圆形按钮宽度仍使用 `--el-button-size`。
  - 将表单 label 的高度/行高覆盖限定为不匹配 `.el-form--label-top` 后代，保留水平标签的主题尺寸适配，同时保留 Element Plus 顶部标签的 `height:auto` 与行高。
- `packages/qst-ui-system/src/styles/css/override_element_plus.css`
  - 由 `pnpm build:style` 从 SCSS 同步生成的编译产物。
- `packages/qst-ui-system/stylelint.config.cjs`
  - 为 `override_element_plus.scss` 增加 Element Plus BEM 类名可匹配的 `selector-class-pattern` 配置，保持其余 stylelint 规则生效。
- `packages/qst-ui-system/src/styles/scss/normalize.scss`
  - 修复既有 4 个 stylelint 规则问题（空行与属性顺序），不改变选择器和样式行为。
- `packages/qst-ui-system/src/styles/css/normalize.css`
  - 由 `pnpm build:style` 从 SCSS 同步生成的编译产物。
- `examples/main/test/element-plus-layer-overrides.test.ts`
  - 新增回归测试，通过解析 `generateThemeCss` 输出，断言按钮状态颜色不再由 `qst-ui-system` 层直接覆盖、link/circle 与 label-top 选择器边界正确，以及其余覆盖仍位于主题层。

### 明确不建

- 不修改 `packages/qst-ui-system/src/theme/utils.ts` 的 `wrapThemeStyles` 分层策略、默认层名称或主题变量生成逻辑。
- 不引入新的依赖或升级 Element Plus 版本。

## Source coverage

来源覆盖边界：用户本次请求正文及其直接附带的 2 张截图；两张截图仅作为禁用按钮回归现象的视觉证据使用。

| 来源条目与位置 | 读取状态 | 需要保留的内容 | Spec 位置 | 验收 ID | 覆盖状态 | 理由或替代关系 |
| --- | --- | --- | --- | --- | --- | --- |
| S1：用户请求正文第 1 句 | complete | `override_element_plus.scss` 在 CSS 分层后出现 Element Plus 样式问题 | brief.md「目标」「现状与根因」 | A1、A4 | covered | 本次修复范围与根因分析 |
| S2：用户请求正文第 2 句 + 附图 1（`codex-clipboard-8931b509-a685-4b32-bb67-273477e52d24.png`） | complete | 图 1 的“按钮禁用”区域中 Primary 禁用按钮为静止/禁用外观，作为对照基线 | brief.md「现状与根因」「关键决定」 | A1、A2 | covered | 视觉基线，确认目标组件为 Element Plus 按钮禁用态 |
| S3：用户请求正文第 2 句 + 附图 2（`codex-clipboard-bf768a9e-4341-457f-b043-d7adedb5458d.png`） | complete | 图 2 中同一 Primary 禁用按钮鼠标按下时出现额外高亮；纯 Element Plus 禁用时应无按下效果；根因是 `qst-ui-system` 层优先级高于 `element-plus` | brief.md「现状与根因」「关键决定」 | A1、A2 | covered | 复现现象与预期行为 |
| S4：用户请求正文第 3 句 | complete | 对照 `override_element_plus.scss` 与 Element Plus 组件样式，调整覆盖文件修复一系列因分层优先级变更导致的同类样式问题 | brief.md「范围」「关键决定」 | A2、A3、A4、A5 | covered | 全量审查与同类回归修复要求 |

## 关键决定

- 保持 `@layer qst-ui-normalize, element-plus, qst-ui-system` 的现有层顺序不变；不通过降低 `qst-ui-system` 层优先级掩盖问题，所有修复落在 `override_element_plus.scss`。
- 按钮的交互、禁用、link、text、plain 等状态语义交回 Element Plus 自身规则；qst 层只通过主题 CSS 变量和必要的尺寸/布局覆盖参与，不再直接声明会压过状态规则的按钮颜色属性。
- 普通按钮继续使用 `--el-component-size`/`--el-component-size-small`/`--el-component-size-large` 与 `--el-spacing-*` 控制高度和内边距；圆形按钮继续通过 `--el-button-size` 保持宽高一致，但不覆盖 Element Plus 的圆形内边距；链接按钮保留 Element Plus 的 `height:auto`。
- 表单 label 的固定高度/行高只用于非顶部标签布局；`el-form--label-top` 保持 Element Plus 的 `height:auto` 与按尺寸行高。
- 其余与 Element Plus 2.6.3 状态/变体规则无冲突的现有主题覆盖保持不变，不借本次修复重做无关主题变量、布局或依赖。
- 保留 `src/styles/css/override_element_plus.css` 与 SCSS 同步，并用回归测试锁定容易再次被分层优先级破坏的选择器边界。
- 用户明确选择扩大范围修复 stylelint 基线：保留原 A6 不变，调整 `stylelint.config.cjs` 以允许 Element Plus BEM 类名，并修正 `normalize.scss`、`override_element_plus.scss` 的既有 stylelint 格式/属性顺序问题；编译后的 CSS 行为保持不变。

# 非目标

- 不修改 CSS layer 顺序、`wrapThemeStyles` 的分层实现、主题变量命名/生成算法或默认主题数据。
- 不升级、改造或覆盖 Element Plus 库源码；不修改示例页主题编辑器的 UI 结构与文案。
- 不新增 Element UI、Ant Design、Vant、Tailwind 适配，不新增运行时依赖。
- 不处理与本次分层优先级变化无关的既有覆盖行为，例如已废弃的 `.el-button--text` 变体、历史主题 token 兼容问题。
- 不发布 npm 包、不修改版本号、不创建 PR、不推送远程。

# 验收示例

- A1：在 `@layer element-plus, qst-ui-system` 下，禁用态 `el-button`（含 primary 及 solid/plain/text/link 等变体）在鼠标按下、hover、focus 组合状态下保持 Element Plus 禁用态的文字、背景和边框，不出现额外高亮。
- A2：按钮普通态 hover/active/focus-visible 与 `is-link`、`is-text`、`is-plain`、`is-has-bg` 等变体遵循 Element Plus 原生状态语义；生成的 `qst-ui-system` 层不再用 `.el-button:focus`/`.el-button:active` 等规则直接覆盖按钮颜色。
- A3：按钮尺寸适配保留：普通按钮高度/内边距跟随 `--el-component-size*` 与主题间距（small/large 正确）；圆形按钮宽高跟随 `--el-button-size` 且保留 Element Plus 圆形内边距；链接按钮保持 `height:auto` 与 Element Plus 链接内边距。
- A4：水平表单 label 继续按 `--el-component-size*` 设置高度/行高；`el-form--label-top` 表单的 label 保持 Element Plus 的 `height:auto` 与按尺寸行高，不被 qst 覆盖层固定成组件高度。
- A5：完整审查 `override_element_plus.scss` 的其余直接属性覆盖，确认未再与 Element Plus 2.6.3 的状态/变体规则产生同类层级优先级冲突，并且不改变既有无冲突的输入框、选择器、单选/复选、开关、对话框、折叠面板、分割线覆盖效果。
- A6：`pnpm --dir packages/qst-ui-system build:style` 生成的 `src/styles/css/override_element_plus.css` 与 SCSS 同步；新增回归测试覆盖 A1-A4 的选择器边界；主题包构建、示例测试、类型检查、lint 与 stylelint 通过，示例页禁用按钮按下无异常高亮。
