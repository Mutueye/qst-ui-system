# 目标

在 `@itshixun/qst-ui-system` 的 `defaultThemeList` 中补充 `extra-color`（自定义附加色）配置，为默认主题提供三种额外颜色；同时在 `examples/main` 主题编辑器页面的预览区增加自定义附加色预览，展示当前主题的附加色 key、色值及色块。

# 范围

## 目录结构

### 修改

- `packages/qst-ui-system/src/theme/defaultThemeList.ts` — 为 `athena`、`uplus`、`purple` 三套默认主题补充同一组 `extra-color` 配置（light/dark 共用），包含 `brand`、`accent`、`highlight` 三种颜色。
- `examples/main/src/modules/themeEditor/views/components/perviewer/ExtraColorPreview.vue` — 新增“自定义附加色”预览组件，动态读取当前主题的 `extra-color` 条目并渲染色块、key 与色值。
- `examples/main/src/modules/themeEditor/views/ThemeEditor.vue` — 在预览区接入 `ExtraColorPreview`，位置放在填充色预览之后、圆角预览之前，与编辑器分类顺序一致。
- `examples/main/test/` — 补充测试，覆盖默认主题 extra-color 数据、CSS 变量输出、UnoCSS 映射及预览展示行为。

# 非目标

- 不修改 `extra-color` 的 CSS 变量命名规则（`--el-extra-color-<key>`）、主题生成逻辑或 UnoCSS 自动收集逻辑。
- 不新增编辑器分类或改变现有编辑器控件行为（`extra-color` 编辑器分类已存在）。
- 不迁移浏览器 localStorage 中已保存的旧主题数据。
- 不执行 npm 发布、git push 或创建 PR。

# 关键决定

- 三种默认额外颜色采用：`brand: '#2563eb'`、`accent: '#7c3aed'`、`highlight: '#14b8a6'`，在 `athena`、`uplus`、`purple` 的 `base['extra-color']` 中统一配置，同时作用于 light/dark 模式。
- 预览组件按当前主题当前日夜模式的 `extra-color` key 动态生成卡片；色块使用 CSS 变量渲染，展示 key 与实际色值，并随主题切换、日夜模式切换和编辑器修改更新。
- 当前主题没有 `extra-color` 条目时，预览组件保持空列表且不报错。

# 验收示例

- `defaultThemeList` 中 `athena`、`uplus`、`purple` 三个主题的 light/dark 配置均包含 `extra-color`，key 为 `brand`、`accent`、`highlight`，颜色值与关键决定一致；生成的 CSS 包含对应的 `--el-extra-color-*` 变量及其 rgb 变量。
- `generateUnocssTheme({ themeList: defaultThemeList })` 自动生成 `colors.extra.brand`、`colors.extra.accent`、`colors.extra.highlight`，值分别为 `var(--el-extra-color-...)`。
- `examples/main` 主题编辑器预览区展示“自定义附加色”区块，列出当前主题 `extra-color` 的全部 key，显示色块和色值；切换主题或日夜模式、修改附加色后预览同步更新。
- 空 `extra-color` 配置下预览组件不报错，不展示无效色卡。
- 根目录 `pnpm build`、`examples/main` 的 `test` 与 `build:example`、根目录 `pnpm lint` 全部通过。
