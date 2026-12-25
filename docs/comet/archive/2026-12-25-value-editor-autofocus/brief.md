# 目标

主题编辑器（`apps/theme-editor`）中，点击颜色无关字段（圆角、间距、字号、组件大小）的只读展示区域进入编辑态时，输入框自动获得焦点，光标自动定位到当前字符串内容尾部，用户可直接在末尾继续输入或按键提交，无需再次点击输入框。

# 范围

## 目录结构

### 修改

- `apps/theme-editor/src/modules/themeEditor/views/components/editor/ValueEditor.vue`：进入编辑态并渲染出 `el-input` 后，自动聚焦其内部原生 `input`；保持现有 CSS 值初始化、确定提交、Enter/Esc 快捷键、失焦取消行为不变。
- `apps/theme-editor/test/value-editor.test.ts`：补充进入编辑态自动聚焦输入框的单元测试，并回归失焦取消等既有行为。

### 不修改

- 颜色字段编辑器 `ColorEditor.vue` 及主题库包 `packages/qst-ui-system`：本次仅调整颜色无关字段的值输入组件。

# 非目标

- 不改变颜色无关字段的 CSS 值校验规则、Enter/Esc 快捷键语义或失焦取消逻辑。
- 不改变点击“确定”后、Esc 取消后或失焦退出编辑态后的焦点去向。
- 不为颜色字段新增输入框自动聚焦行为。

# 验收示例

- 点击颜色无关字段（如圆角 `small`）的只读值区域后，组件切换为输入框 + “确定”按钮，焦点立即位于该输入框内（`document.activeElement` 为内部 `input`），且光标位置（selectionStart / selectionEnd）位于当前输入值字符串末尾、未全选文本。
- 自动聚焦不触发失焦取消；聚焦后按 Enter 可提交合法值，按 Esc 可取消编辑并恢复原值，点击外部区域失焦仍正常退出编辑态。
- `apps/theme-editor` 的单元测试与构建类型检查通过。

关联 Spec：`specs/theme-editor-light-dark/spec.md`（capability `theme-editor-light-dark`，delta 新增 requirement `color-independent-input-autofocus`）。
