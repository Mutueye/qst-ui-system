# 目标

更新 demo 项目（examples/main）主题编辑器，对接最新 qst-ui-system 的主题配置字段；主题编辑器页面切换主题时去掉骨架屏加载遮罩。

# 范围

## 目录结构

### 修改

- `examples/main/src/modules/themeEditor/views/ThemeEditor.vue` — 删除骨架屏遮罩与切换主题时的 fake loading 逻辑。
- `examples/main/src/modules/themeEditor/views/composables/useThemeConfigList.ts` — CSS 变量取值改从实际挂载主题类的目标元素读取，修复 targetEl 引入后取值落空。
- `examples/main/src/utils/theme/themeManager.ts` — editorCategories 增加 ExtraColor（自定义附加色）分类，覆盖 cssVarCodex 全部分类。

# 非目标

- 不修改 packages/qst-ui-system 主题库本体。
- 不改动预览组件结构与样式布局。

# 验收示例

- editorCategories 包含 cssVarCodex 中全部 ThemeCategory（含 extra-color），主题配置含额外颜色时编辑器可展示编辑。
- 主题编辑器预览区各卡片正确显示 CSS 变量值（非空字符串）。
- 切换主题时不出现骨架屏遮罩，编辑器与预览即时渲染，代码中无残留 pageLoading/fakePageLoading 逻辑。
- 根目录 `pnpm build`、examples/main `pnpm build:example`（vue-tsc 类型检查 + vite build）、examples/main `pnpm test`、根目录 `pnpm lint` 全部通过。
