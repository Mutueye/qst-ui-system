# 目标

UnoCSS 官方 Vite 集成文档推荐将配置放在独立的 `uno.config.ts`，由 `Unocss()` 插件自动加载。因此将 `examples/main` 的 UnoCSS 配置从 `vite.config.ts` 的内联配置迁移到独立的 `uno.config.ts`，并将 `examples/main/unocss.theme.ts` 中的主题和图标集合完整并入该配置，保持现有构建产物和原子类生成行为不变。

# 范围

## 目录结构

### 新建

- `examples/main/uno.config.ts` — 承载完整 UnoCSS 配置：`presetUno`、`presetAttributify`、`presetIcons`（包含 `uplus` 图标集合）、`safelist`、transformers，以及由 `generateUnocssTheme()` 与既有 `breakpoints` 合并得到的 `theme`。

### 修改

- `examples/main/vite.config.ts` — 改为无参数调用 `Unocss()`，移除内联 UnoCSS 配置及主题、图标相关导入；保留 `vue`、`qstUiThemeCss`、`lazyPlugins`、alias、proxy、test 等现有配置。
- `examples/main/tsconfig.node.json` — 将 `include` 中的 `unocss.theme.ts` 替换为 `uno.config.ts`。

### 删除

- `examples/main/unocss.theme.ts` — 内容已全部并入 `uno.config.ts`，不再保留该文件。

## 关键决定

- 采用 UnoCSS 官方推荐的 `uno.config.ts` 配置入口和 `defineConfig` 写法。
- 不改为 `qstUiPreset`；现有项目通过 `generateUnocssTheme()` 提供主题映射，并通过 `qstUiThemeCss` 插件输出静态主题 CSS，本次保持该架构。
- 不改变 UnoCSS 依赖版本、preset 顺序、断点值、safelist、transformers、图标集合或主题 token 映射。

# 非目标

- 不升级 UnoCSS、Vite+ 或其他依赖。
- 不修改主题 token 生成逻辑、qst-ui-system 包 API 或静态主题 CSS 生成行为。
- 不新增或调整页面样式、图标或业务功能。
- 不修改 `vite.config.ts` 中与 UnoCSS 无关的开发、代理或测试配置。

# 验收示例

1. `examples/main/uno.config.ts` 存在，使用 `defineConfig` 导出 UnoCSS 配置，完整包含 `presetUno`、`presetAttributify`、带 `uplus` 图标集合的 `presetIcons`、现有 `safelist`、transformers，以及由 `generateUnocssTheme()` 和既有 `breakpoints`（`sm`/`md`/`lg`/`xl`/`xxl` 及 `W1200`–`W1600`）合并得到的 `theme`。
2. `examples/main/unocss.theme.ts` 已删除，`theme`、全部 `breakpoints` 与 `uplusIconCollection` 已并入 `uno.config.ts`，仓库内不再存在 `unocss.theme` 引用。
3. `examples/main/vite.config.ts` 以无参数 `Unocss()` 注册插件，不包含内联 UnoCSS presets、theme、图标或 transformer 配置；其余 Vite 插件和配置保持不变。
4. `examples/main/tsconfig.node.json` 的 `include` 包含 `uno.config.ts`，且不再包含 `unocss.theme.ts`。
5. `examples/main` 的构建和测试通过，且生成的 UnoCSS 样式保留现有 safelist 图标、`uplus` 图标和主题原子类生成结果。
