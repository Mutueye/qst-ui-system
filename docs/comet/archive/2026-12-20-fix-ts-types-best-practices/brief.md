# 目标

按上一轮 TypeScript 审查结论的 P1 → P2 → P3 顺序修复 `packages/qst-ui-system` 的类型、注释、运行时逻辑和工程配置问题：提升严格类型安全与公开声明质量，修复可复现的运行时/状态缺陷，补齐边界校验和类型回归测试，同时保持现有公开 API 的向后兼容。

# 范围

## 修改范围

- `packages/qst-ui-system/tsconfig.json`：开启严格类型检查并修复由此暴露的问题。
- `packages/qst-ui-system/src/theme/types.ts`、`utils.ts`、`theme.ts`、`themeForUnocss.ts`、`defineTheme.ts`、`defaultThemeList.ts`：类型模型、运行时逻辑、颜色生成、输入校验、状态隔离、文档注释。
- `packages/qst-ui-system/src/index.ts`、`generator.ts`、`vite.ts`、`unocss.ts`：保持兼容的公开导出与 Node-safe 类型边界。
- `packages/qst-ui-system/type-tests/**`：新增编译期类型回归测试（UnoCSS 主色声明、Node-safe 入口、DOM 赋值兼容性等）。
- `packages/qst-ui-system/package.json`：增加 `typecheck` 脚本，不发布、不改版本。
- `packages/qst-ui-system/README.md`、`CHANGELOG.md`：同步行为、类型和迁移说明。
- `examples/main/test/**`：补充运行时回归测试，不修改示例应用业务源码。

## 目录结构

### 新建

- `packages/qst-ui-system/src/theme/validation.ts`：主题名、namespace、CSS layer、token key/value 的运行时校验与错误提示。
- `packages/qst-ui-system/type-tests/**`：公开类型与 Node-safe 入口的编译期回归测试。

### 修改

- `packages/qst-ui-system/tsconfig.json`：开启 `strict`、`noUncheckedIndexedAccess`、`exactOptionalPropertyTypes`。
- `packages/qst-ui-system/src/**/*.ts`：按审查报告修复 P1/P2/P3 项，保持现有导出和调用方式。
- `packages/qst-ui-system/package.json`：补充 `typecheck` 脚本。
- `packages/qst-ui-system/README.md`、`CHANGELOG.md`：更新文档。
- `examples/main/test/**`：补充 autoReset、状态隔离、class 清理、颜色解析、输入校验和 UnoCSS 类型回归测试。

### 明确不修改

- `packages/qst-ui-system/src/styles/**`：不改 SCSS/CSS 规则与 layer 顺序。
- `packages/qst-ui-system/bin/qst-ui-theme.mjs`：不改 CLI 实现。
- `examples/main/src/**`：不改示例应用业务功能。
- `packages/qst-ui-system/dist/**`：不提交构建产物。
- 不改版本号，不执行发布、提交、推送或创建 PR。

# 关键决定

## 实施顺序

严格按以下阶段推进，并在每个阶段完成后跑相关检查：

1. **P1**：开启 strict 族配置并修类型错误；修复 UnoCSS 主色公开声明；修复 `autoResetStyleInjection` 默认逻辑。
2. **P2**：主题状态克隆与不可变隔离；重复初始化 class 清理；Node-safe 类型拆分；颜色解析稳健性；输入校验；UILib 契约清晰化；`ThemeConfig` 完整性类型。
3. **P3**：减少 `defineTheme`/`themeForUnocss` 断言与冗余克隆；修复虚线变量递归分支；完善 JSDoc、公开导出说明与类型回归测试。

## 兼容性决策

- 保留现有公共导出、函数签名和默认行为（除本次明确修正的 bug 和更符合文档的默认值）。
- `ThemeOption.targetEl` 改为结构兼容类型，`HTMLElement`/`HTMLElement[]` 仍可直接传入；`themeStorage` 改为最小 `getItem`/`setItem` 结构，`Storage` 仍兼容。
- `UITheme` 保持兼容；新增 `ResolvedThemeConfig`/`ResolvedUITheme` 表示 `defineTheme` 输出的完整 token 配置，不强制收窄现有手工主题类型。
- `UILib` 暂不收窄现有联合类型，新增 `SupportedUILib`/运行时 warning，明确当前只实现 `element-plus`，避免静默误导。
- 不做不兼容的 API 删除或收窄；如实现中发现必须破坏兼容，停止并提交新方案确认。

## 行为决策

- `autoResetStyleInjection`：显式值优先；`styleMode: 'static'` 默认关闭；runtime 且 `cssLayer: false` 默认开启；runtime 且启用 layer 默认关闭。
- 主题初始化/注入时克隆主题配置；`updateThemeColor` 只修改内部当前主题状态，不污染 `defaultThemeList` 或调用方对象。
- 重复初始化时清理库管理的旧主题 class，但保留宿主自定义 class；首次初始化继续支持 SSR 预置主题 class。
- 颜色生成遇到 `var()`、`currentColor`、OKLCH 等 `color2k` 无法解析的合法 CSS 值时保留原始变量，跳过 `-rgb` 与派生色阶，不抛异常。
- 主题名、namespace、CSS layer、token key/value 在边界校验；非法输入给出明确错误，阻止无效选择器和 CSS 注入。
- 不破坏现有分层 CSS、静态 CSS、CSP nonce、持久化和 UnoCSS extra-color 行为。

# 非目标

- 不实现未支持的 Element UI、Ant Design、Vant 等组件库适配。
- 不重构主题编辑器或示例应用业务。
- 不修改 SCSS/CSS 样式规则、不调整 CSS layer 名称或顺序。
- 不进行版本发布、Git 提交、推送、PR 或分支清理。

# 验收示例

- A1：`packages/qst-ui-system` 在开启 `strict`、`noUncheckedIndexedAccess`、`exactOptionalPropertyTypes` 后通过 `typecheck`，现有构建通过。
- A2：公开类型测试证明 `generateUnocssTheme()` 与 `qstUiPreset().theme.colors` 暴露 `primary`、`secondary`、`success`、`warning`、`danger`、`info` 以及 extra colors，`.d.ts` 不再丢失主色键。
- A3：`autoResetStyleInjection` 的 runtime/layer/static/显式值组合均符合文档默认规则，并有回归测试。
- A4：重复初始化、切换/清空 `themeList` 和 `injectThemeStyle` 使用独立主题副本；`updateThemeColor` 不修改 `defaultThemeList` 或调用方传入对象，且当前主题 CSS 正常更新。
- A5：重复初始化清理旧主题 class、保留 `qst-theme` 与宿主自定义 class；首次初始化仍能识别 SSR 预置的有效主题 class。
- A6：Node-safe 类型回归测试在仅含 `ES2022` lib 的环境中成功导入 `generator` 与 `vite`，不出现 `HTMLElement`/`Storage` 全局类型错误；浏览器侧仍可将 `HTMLElement`/`Storage` 传入。
- A7：`toRgb` 输出格式正确；hex/rgb/transparent 正常，`var()`/`currentColor`/OKLCH 等不可解析值在主题 CSS 生成时降级且不抛错，并保留原始变量。
- A8：非法主题名、保留名、namespace、CSS layer、token key/value 被明确拒绝；合法配置的 CSS/class 行为保持兼容，新增回归测试。
- A9：`UILib` 兼容类型与文档准确说明当前仅支持 `element-plus`，不支持传入时不再静默伪装支持；`element-plus` 行为不变。
- A10：`ResolvedThemeConfig`/`ResolvedUITheme` 类型表达 `defineTheme` 完整输出且不破坏 `UITheme` 兼容性；`defineTheme`/`themeForUnocss` 断言和冗余克隆减少。
- A11：虚线变量递归分支修复并覆盖测试；`generateUnocssTheme` 的内联/多层配置结果正确，现有 extra-color 与旧位置参数 API 保持兼容。
- A12：公开类型与函数的 JSDoc、README、CHANGELOG 与实现一致，枚举成员注释进入 `.d.ts`，`updateThemeColor` 与 `toRgb` 文档无漂移。
- A13：`pnpm -r build`、`examples/main` 测试与构建通过，无 CSS layer/静态 CSS 回归；未修改非目标文件、未改版本或执行发布/Git 交付。
