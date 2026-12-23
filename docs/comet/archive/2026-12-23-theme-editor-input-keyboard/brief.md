# 目标

为 `/examples/main` 主题编辑器中如图的编辑态输入框增加键盘操作：输入框激活编辑状态时，按 Enter 提交本次编辑，按 Esc 取消编辑并恢复到非编辑态。

# 范围

## 目录结构

### 修改

- `examples/main/src/modules/themeEditor/views/components/editor/ValueEditor.vue` — 为编辑态输入框绑定 Enter 和 Esc 键盘处理：Enter 复用现有确认逻辑，Esc 复用现有取消逻辑。
- `examples/main/test/value-editor.test.ts` — 增加 Enter 提交有效值、Enter 提交无效值保持编辑态、Esc 取消并恢复原值的测试。

### 明确不修改

- `examples/main/src/modules/themeEditor/views/components/editor/ColorEditor.vue` 及颜色类字段的交互。
- 现有“确定”按钮、失焦取消和 CSS 值校验规则。
- 主题数据结构、默认主题、变量注入、预览区、导入导出和持久化行为。
- `packages/qst-ui-system/src/**` 的主题库实现。

## Source coverage

覆盖边界：用户提供的单张主题编辑器截图，用于定位需要增加键盘交互的编辑态输入框；截图内的字段标识、输入框和“确定”按钮全部纳入覆盖。

| 来源条目与位置 | 读取状态 | 需要保留的内容 | Spec 位置 | 验收 ID | 覆盖状态 | 理由或替代关系 |
| --- | --- | --- | --- | --- | --- | --- |
| S1：用户附件截图（`xs` / `--el-spacing-xs` 编辑态） | complete | 主题编辑器中颜色无关字段处于编辑态时显示输入框和“确定”按钮（截图示例为间距 `xs`，输入 `12px`）；本次要求在该编辑态输入框上支持 Enter 提交编辑、Esc 取消编辑并回到非编辑态 | `specs/theme-editor-light-dark/spec.md` 的 `Requirement: color-independent-input-keyboard-shortcuts` | A1、A2、A3 | covered | 当前有效需求；截图用于定位编辑态输入框，键盘行为来自用户文字请求 |

# 关键决定

- Enter 复用现有确认逻辑：先去首尾空白并执行现有 CSS 值校验；有效时退出编辑态并在值变化时触发 `change`，无效时保持编辑态、保留无效输入并显示原提示。
- Esc 复用现有取消逻辑：丢弃未提交输入，退出编辑态并恢复显示原 `cssValue`，不显示校验提示，不触发 `change`。
- 键盘事件仅在编辑态输入框上处理，不改变点击“确定”、失焦取消以及颜色类字段的既有行为。
- 本次属于已关联能力 `theme-editor-light-dark` 的扩展，通过 change 的 `delta.yaml` 追加“颜色无关字段输入框键盘快捷键”需求，不独立编辑库端能力规格。

# 非目标

- 不新增或修改 CSS 校验规则、校验属性映射或错误提示文案。
- 不改变颜色无关字段在 light/dark 两套配置间的同步方式。
- 不为颜色选择器或其他编辑器控件增加键盘快捷键。
- 不修改主题编辑器布局、预览区、主题存储和 qst-ui-system 主题库。

# 验收示例

- A1：颜色无关字段的编辑态输入框按 Enter 时执行与点击“确定”相同的提交逻辑：有效值去除首尾空白后退出编辑态，并在值变化时触发 `change`。
- A2：编辑态输入框输入无效值时按 Enter，沿用现有校验行为：显示提示、不触发 `change`、不退出编辑态，并保留输入框内的无效值。
- A3：编辑态输入框按 Esc 时取消本次编辑：不显示校验提示、不触发 `change`，退出编辑态并恢复显示原 `cssValue`。
- A4：新增测试覆盖 Enter 有效提交、Enter 无效值保持编辑态和 Esc 取消恢复原值；`examples/main` 的测试、构建和 lint 通过。
