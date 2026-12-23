# 目标

为 `/examples/main` 主题编辑器中的颜色无关字段（圆角、间距、字号、组件大小）输入框增加 CSS 有效值校验。用户点击“确定”时，若输入值不是对应 CSS 属性的有效值，界面给出提示并保留输入框内的无效值，不更新主题配置。

# 范围

## 目录结构

### 修改

- `examples/main/src/utils/theme/themeManager.ts` — 为颜色无关分类声明用于校验的 CSS 属性，并提供 CSS 值校验函数（优先使用浏览器 `CSS.supports`，同时拒绝空值、控制字符及 `;`、`{`、`}`、`<`、`>`）。
- `examples/main/src/modules/themeEditor/views/components/editor/EditorSection.vue` — 将颜色无关字段的校验属性传给 `ValueEditor`。
- `examples/main/src/modules/themeEditor/views/components/editor/ValueEditor.vue` — 点击“确定”时校验输入值；无效时显示提示并保持编辑状态，保留输入框内的无效值，不触发 `change`。
- `examples/main/test/value-editor.test.ts` — 增加校验属性映射、有效值保存、无效值提示与保持编辑状态、空值和危险字符拒绝的测试。

### 明确不修改

- `packages/qst-ui-system/src/**` — 不修改主题库 API、CSS 生成或库端校验实现。
- `examples/main/src/modules/themeEditor/views/components/editor/ColorEditor.vue` 及颜色类字段 — 本次只处理颜色无关字段输入框。
- 颜色无关字段跟随全局模式、编辑时同步 light/dark 配置的既有行为。
- 主题数据结构、默认主题 token、导出 JSON 格式和持久化格式。

# 关键决定

- 颜色无关字段的 CSS 校验属性：圆角使用 `border-radius`，间距使用 `margin`，字号使用 `font-size`，组件大小使用 `width`。
- 有效值判定优先调用浏览器 `CSS.supports(property, value)`；在没有该 API 的环境中使用元素样式解析兜底。空值、仅空白、控制字符以及 `;`、`{`、`}`、`<`、`>` 一律视为无效，避免生成损坏的主题 CSS。
- 点击“确定”时先去除首尾空白再校验。有效时保存该值，继续沿用现有逻辑同步更新 light/dark 两套主题配置并重设主题变量；无效时显示 `ElMessage.warning` 提示，不触发 `change`、不重设主题变量，不退出编辑，不变更输入框内的无效值。
- 本次属于已关联能力 `theme-editor-light-dark` 的扩展，通过 change 的 `delta.yaml` 追加“颜色无关字段输入校验”需求，不独立编辑库端能力规格。

# 非目标

- 不校验颜色类字段的颜色选择器取值。
- 不增加超出 CSS 有效性的业务限制（例如强制单位、限定单位种类或限定数值范围）。
- 不修改主题编辑器布局、预览区、主题存储、导入导出流程和 qst-ui-system 主题库。

# 验收示例

- A1：颜色无关字段（圆角、间距、字号、组件大小）的输入框在点击“确定”时按对应 CSS 属性校验：圆角为 `border-radius`、间距为 `margin`、字号为 `font-size`、组件大小为 `width`；空值、仅空白、包含控制字符或 `;`、`{`、`}`、`<`、`>` 的值均判定为无效。
- A2：输入无效 CSS 值时点击“确定”，显示提示信息，不触发配置变更，不重写主题变量，不退出编辑，且输入框仍保留用户输入的无效值。
- A3：输入有效 CSS 值（例如 `4px`、`1rem`、`100%`、`calc(100% - 8px)`、`var(--el-spacing-sm)`）点击“确定”后，去除首尾空白并按现有行为同步更新 light/dark 两套主题配置和主题变量。
- A4：新增测试覆盖校验属性映射、有效值保存、无效值提示与保持编辑状态、空值和危险字符拒绝；`examples/main` 的测试、构建和 lint 通过。
