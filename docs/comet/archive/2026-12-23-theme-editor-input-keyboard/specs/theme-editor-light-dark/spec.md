# Capability: theme-editor-light-dark

## Requirements

### 编辑器局部模式分区

主题编辑器编辑区的同一个 `el-scrollbar` 内按以下顺序渲染三部分：

1. Light 模式颜色区：使用 `--el-light` 局部模式类，展示主题色、文字色、背景色、边框色、填充色、自定义附加色在 light 模式下的字段。
2. Dark 模式颜色区：使用 `--el-dark` 局部模式类，展示同一组颜色分类在 dark 模式下的字段。
3. 颜色无关区：不添加局部模式类，展示圆角、间距、字号、组件大小字段，并跟随全局 `dayNightMode`。

Light 与 Dark 颜色区同时存在，不要求用户先切换全局模式；局部模式区应具有当前模式的背景与文字颜色，且不影响页面其他区域。

Acceptance: A1

### 颜色字段按模式独立编辑

颜色分类字段的读取和写入必须限定在所属局部模式。修改 Light 区字段只更新 `config.light` 对应 token；修改 Dark 区字段只更新 `config.dark` 对应 token。修改后调用主题变量注入，使当前主题立即生效。

同一个颜色 token（例如 `primary`）允许在 light/dark 两套配置中保存不同值；Light 区编辑不得覆盖 Dark 区值，反之亦然。

Acceptance: A2

### 颜色无关字段跟随全局模式

颜色无关字段只渲染一份，不包裹局部模式类，其显示值读取全局 `dayNightMode`。当全局 light/dark 模式切换时，字段显示值同步切换到对应模式；编辑颜色无关字段时同步更新 light/dark 两套配置，保持这些字段与模式无关。

Acceptance: A3

### 预览区双模式展示

预览区的同一个 `el-scrollbar` 内按顺序渲染 Light 完整预览和 Dark 完整预览，分别包裹 `--el-light` 与 `--el-dark` 局部模式作用域。两套预览都包含主题色色阶、文字色、背景色、边框色、填充色、附加色以及综合组件示例。

预览组件的实际 CSS 变量值由当前局部作用域模式决定；主题色 19 级色阶、各颜色卡片显示值以及综合示例的实际样式必须与当前预览模式一致，不能因为全局模式为 light/dark 而显示另一套值。

Acceptance: A4

### 局部模式能力与回归检查

复用 qst-ui-system 已有的 `athena dark`、`athena --el-dark`、`--el-dark`、`--el-light` 局部模式支持，不改变库端变量生成规则。新增测试覆盖分类分组、按模式更新 token、颜色无关字段双模式同步、主题 CSS 变量映射与局部模式注入；构建、类型检查、测试和 lint 通过。

Acceptance: A5

## Requirement: color-independent-input-validation 颜色无关字段输入校验

主题编辑器中颜色无关字段（圆角、间距、字号、组件大小）的输入框在点击“确定”时校验输入值是否为合法 CSS 值。校验属性映射为：圆角 `border-radius`、间距 `margin`、字号 `font-size`、组件大小 `width`。空值、仅空白、包含控制字符或包含 `;`、`{`、`}`、`<`、`>` 的值一律视为无效；其他值使用浏览器 `CSS.supports` 判定，无该 API 时使用元素样式解析兜底。

输入有效值时，保存去除首尾空白后的值，并按现有行为同步更新 light/dark 两套主题配置和主题变量。输入无效值时，显示提示，不更新主题配置、不重设主题变量，不退出编辑，不变更输入框内的无效值。

## Requirement: color-independent-input-keyboard-shortcuts 颜色无关字段输入框键盘快捷键

主题编辑器中颜色无关字段的输入框处于编辑态时，支持键盘操作：按 Enter 执行与点击“确定”相同的提交逻辑，有效值去除首尾空白后退出编辑态并按现有行为更新主题配置，无效值显示提示并保持编辑态和输入框内的无效值；按 Esc 取消本次编辑，不触发校验或变更，退出编辑态并恢复显示原值。键盘操作不改变现有“确定”按钮、失焦取消和 CSS 值校验行为。

