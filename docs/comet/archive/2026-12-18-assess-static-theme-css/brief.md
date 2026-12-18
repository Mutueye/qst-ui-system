# 目标

评估将 `@itshixun/qst-ui-system` 的主题变量和 Element Plus 覆盖样式从 JS 运行时注入改为构建期静态 CSS，或由 UnoCSS preset 在构建期生成的影响；在保留宿主项目自定义主题列表和动态调整主题参数能力的前提下给出结论。只做调查与评估，不修改库源码。

# 范围

## 调查范围

- `packages/qst-ui-system/src/theme/theme.ts`：运行时 `<style>` 注入、主题切换、持久化与动态更新链路。
- `packages/qst-ui-system/src/theme/utils.ts`：主题 CSS 生成、reset/override 拼接、CSS layer 与主题类名替换。
- `packages/qst-ui-system/src/theme/defineTheme.ts`、`defaultThemeList.ts`：宿主自定义主题列表与默认主题数据。
- `packages/qst-ui-system/src/theme/themeForUnocss.ts`、`src/unocss.ts`：现有 UnoCSS 构建期 API 的职责边界。
- `examples/main` 的主题 store、主题编辑器和 UnoCSS/Vite 接入：动态编辑、持久化、主题列表新增/删除与首屏加载方式。
- 包入口、构建与 README/CHANGELOG：静态化对发布产物、API 兼容、CSS 顺序和宿主接入的影响。

## 交付

- 在聊天中给出结论：AI 建议哪些部分成立、哪些部分不成立或不完整。
- 分别说明对宿主自定义主题列表、动态参数调整、CSP、首屏闪烁、UnoCSS、构建与 API 兼容的影响。
- 给出可行方案、推荐方案、主要风险与不推荐的做法。

# 非目标

- 不实现静态 CSS 生成器、Vite 插件、UnoCSS preset 或任何库源码修改。
- 不修改示例应用、依赖、构建配置、发布产物或现有公开 API。
- 不提交、推送或发布变更。

# 约束与关键决定

- “静态 CSS”指在宿主构建期生成并由外部样式表加载的 CSS，而不是 JS 执行后写入 `<style>` 的 CSS。
- “UnoCSS preset”指构建期生成 CSS 的适配方式；仅提供 `generateUnocssTheme` 这类原子类映射不等于生成主题变量或 Element Plus 覆盖样式。
- “保留宿主项目内自定义主题列表”需要区分两类来源：宿主源码/配置中的构建期主题列表，以及运行时从存储或接口加载的主题列表。
- “保留动态调整主题参数”指运行中切换主题、切换 light/dark，以及在主题编辑器中修改 token 值并立即生效；纯静态 CSS 不应被当作能自动满足此类运行时编辑。
- 结论必须明确：若坚持纯静态 CSS 且不允许任何运行时样式通道，任意运行时新增/编辑主题参数无法同时成立。

# 验收示例

- A1：结论准确说明运行时注入与 CSP `unsafe-inline`/nonce 的关系，并指出静态 CSS 能否消除该需求。
- A2：结论指出静态 CSS 对首屏闪烁的作用边界，明确主题 class 与持久化恢复时机是否仍会造成闪烁。
- A3：结论说明 UnoCSS preset 当前只提供原子类到 `var(--el-*)` 的映射，不能单独替代主题变量与 Element Plus 覆盖样式生成。
- A4：结论分别评估构建期宿主主题列表与运行时主题列表的兼容性，并说明静态 CSS 对新增/删除主题的影响。
- A5：结论明确纯静态 CSS、混合方案、运行时 nonce 方案对动态参数调整能力的支持与代价。
- A6：结论给出推荐方案及不建议的替代方案，且调查过程未修改任何库源码。
