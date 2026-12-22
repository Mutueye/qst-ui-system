# 目标

修复 `examples/main` 主题编辑器预览中，`radio` 与 `checkbox` 按钮组在 dark 模式下相邻按钮之间边框看起来变成 2px 的问题。修复后 dark 与 light 模式下按钮组边框都保持 1px，且选中、禁用、焦点等既有交互状态外观不变。

# 范围

## 目录结构

### 修改

- `packages/qst-ui-system/src/styles/scss/override_element_plus.scss`：为 Element Plus 的 `.el-radio-button__inner` 与 `.el-checkbox-button__inner` 补充不透明背景变量，避免透明背景暴露相邻按钮 outline。
- `packages/qst-ui-system/src/styles/css/override_element_plus.css`：由 SCSS 编译生成的同步产物。
- `examples/main/test/element-plus-layer-overrides.test.ts`：增加回归测试，断言生成的 qst-ui-system 层包含 radio/checkbox button 背景覆盖规则。

### 不建

- 不新增主题编辑器专用样式文件或预览组件分支。
- 不修改主题编辑器模板、状态管理、持久化逻辑或预览结构。

# 非目标

- 不把 dark 主题的 `--el-fill-color-blank` 从 `transparent` 全局改成不透明颜色，避免改变其他 Element Plus 组件在任意背景上的透明融合行为。
- 不调整 radio/checkbox 按钮组的布局、尺寸、圆角、outline 几何、负边距或交互逻辑。
- 不修改 Element Plus 依赖版本。

# 关键决定

## 根因

dark 主题默认将 `fill-color-blank` 设为 `transparent`。Element Plus 的 `.el-radio-button__inner` 与 `.el-checkbox-button__inner` 使用：

- `background: var(--el-button-bg-color, var(--el-fill-color-blank))`
- `outline: var(--el-border)`

相邻按钮紧贴排列，每个按钮 1px 的 outline 都会向自身盒模型外侧延伸 1px，进入相邻按钮区域。light 模式下按钮背景为不透明白色，后一个按钮的背景会覆盖前一个按钮延伸过来的 outline，因此只看到 1px；dark 模式下背景透明，前一个按钮的 outline 透出，与后一个按钮的 outline 叠加成 2px。官方 Element Plus dark 模式使用不透明的 `fill-color-blank`，所以不会出现该现象。

## 修复策略

在 qst-ui-system 样式层为 `.el-radio-button__inner` 与 `.el-checkbox-button__inner` 设置：

- `--el-button-bg-color: var(--el-bg-color)`
- `--el-button-disabled-bg-color: var(--el-bg-color)`

Element Plus 的选中、勾选、禁用已选中状态仍通过自身的 `background-color` 规则覆盖基础背景，因此状态色保持不变；普通与禁用未选中按钮获得不透明背景，覆盖相邻按钮的 outline，边框恢复为 1px。该方案不改变按钮布局和尺寸，且只影响 radio/checkbox button。

# Open questions

无。

# 验收示例

- 验收：dark 模式下，主题编辑器预览中的 radio 按钮组相邻按钮之间只显示 1px 边框，不出现 2px 叠加线。
- 验收：dark 模式下，主题编辑器预览中的 checkbox 按钮组相邻按钮之间只显示 1px 边框，不出现 2px 叠加线。
- 验收：light 模式下 radio/checkbox 按钮组外观与修复前一致；dark 模式下选中、勾选、禁用、禁用已选中状态的颜色与修复前一致。
- 验收：生成的 qst-ui-system 层 CSS 包含 radio/checkbox button 背景变量覆盖规则，回归测试通过。
