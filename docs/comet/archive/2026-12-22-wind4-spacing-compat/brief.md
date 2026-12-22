# 目标

在 `@itshixun/qst-ui-system` 中提供以 UnoCSS `presetWind3` 为基础的官方 UnoCSS preset（`qstUiPreset`），统一 QST 主题映射与静态主题 CSS preflight；将 `examples/main` 切换到该 preset；升级 `@itshixun/qst-ui-system` 至 `0.5.0` 并同步更新 README、CHANGELOG。

# 范围

## 需求与约束

1. `qstUiPreset()` 以 `unocss/preset-wind3` 为基础实现：
   - 复用 `presetWind3` 的 rules、shortcuts、variants、preflights、extractor 等能力；
   - 将 `generateUnocssTheme()` 生成的 QST 主题深度合并到 Wind3 默认主题之上，QST token 覆盖同名项，同时保留 Wind3 默认能力（例如 `bg-red-500`、`p-4`）；
   - 保留 QST 静态主题 CSS preflight；
   - 兼容 QST 既有 options（`themeList`、`namespace`、`cssReset`、`uiLibs`、`cssLayer`、`extraColorConfig`），并透传 `presetWind3` options（如 `important`、`preflight`、`dark`、`prefix` 等）。
2. `examples/main/uno.config.ts` 使用 `qstUiPreset()`，不再组合 `presetWind4()` + `generateUnocssTheme()`；保留 `presetAttributify`、`presetIcons` 与 transformers；断点配置改用 Wind3 的 `breakpoints` 键。
3. 当使用 `qst-ui-system` + UnoCSS 时，文档明确要求以 `qstUiPreset()` 作为基础 preset，不单独注册 `presetWind3()` 或 `presetWind4()`；`qstUiPreset()` 已内置 `presetWind3`。
4. 恢复 `right-spacing-xxxs`、`-right-spacing-xxxs` 等命名 spacing 类的识别与生成，并补充回归测试。
5. `packages/qst-ui-system/package.json` 版本升级为 `0.5.0`；增加 `unocss` optional peerDependency 与 devDependency，Rollup 将 `unocss/preset-wind3` 标记为 external。
6. 更新根目录、包内及 `examples/main` 的 README；更新根目录与包内 CHANGELOG，记录 `0.5.0` 的 Added / Fixed / Changed 及迁移说明。
7. 更新 `pnpm-lock.yaml`，确保依赖声明一致。

## 已调查事实

- `generateUnocssTheme()` 已将 spacing / component-size token 写入 `theme.spacing`，`p-spacing-*`、`m-spacing-*`、`w-spacing-*`、`gap-spacing-*` 等 Wind4 规则仍可识别。
- UnoCSS `66.14.0` 的 `presetWind4` 中，inset（`top-*`、`right-*`、`bottom-*`、`left-*`、`start-*`、`end-*`、`inset-*`）、translate（`translate-*`）和 flex-basis（`basis-*`）规则不再读取 `theme.spacing` 的命名 token，只处理数字、括号值等；`presetWind3` 对应规则会读取 `theme.spacing`。
- 复现结果：相同 `generateUnocssTheme()` 主题下，`presetWind3` 能生成 `right-spacing-xxxs { right: var(--el-spacing-xxxs) }`，`presetWind4` 不匹配该 class；`translate-x-spacing-*`、`basis-spacing-*` 同类失效。
- 最新 UnoCSS 版本仍为 `66.14.0`，升级无法解决该问题；改为 Wind3 基础 preset 可同时修复上述兼容问题。

## 目录结构

- 修改 `packages/qst-ui-system/src/theme/themeForUnocss.ts`：实现基于 `presetWind3` 的 `qstUiPreset` 与主题合并。
- 修改 `packages/qst-ui-system/package.json`、`packages/qst-ui-system/rollup.config.cjs`、`pnpm-lock.yaml`：版本、依赖与打包配置。
- 修改 `packages/qst-ui-system/type-tests/node.ts`、`packages/qst-ui-system/type-tests/dist.node.ts`：覆盖新 preset 类型。
- 修改 `examples/main/uno.config.ts`：使用 `qstUiPreset()` 与 Wind3 `breakpoints`。
- 修改 `examples/main/test/unocss-extra-colors.test.ts`、`examples/main/test/static-theme-css.test.ts`：验证 Wind3 基础能力、QST 主题、preflight 与命名 spacing 类回归。
- 修改 `README.md`、`packages/qst-ui-system/README.md`、`examples/main/README.md`、`CHANGELOG.md`、`packages/qst-ui-system/CHANGELOG.md`。

# 非目标

- 不修改 qst-ui-system 的主题生成、CSS 变量命名与主题运行时逻辑。
- 不移除 `generateUnocssTheme()`，保留为底层/兼容 API。
- 不修改 `examples/main/src/modules/layout/views/components/MenuItem.vue` 中的 `right-spacing-xxxs`；修复 preset 后该 class 应恢复识别。
- 不升级 UnoCSS 版本，保持与 `66.14.0` 兼容。

# Open questions

无。

# 验收示例

- A1：`qstUiPreset()` 返回的 preset 包含 `presetWind3` 的 rules/shortcuts/variants/preflights 等能力，并包含合并后的 QST theme 与静态主题 CSS preflight。
- A2：单独使用 `qstUiPreset()` 时，`bg-red-500`、`p-4` 等 Wind3 默认能力仍生效；`bg-primary`、`p-spacing-sm`、`w-component-size-large`、`rounded-base`、`text-size-medium` 等 QST 主题能力生效。
- A3：`qstUiPreset()` 下 `right-spacing-xxxs`、`-right-spacing-xxxs` 等命名 spacing 类生成正确 CSS，不再依赖 `presetWind4`。
- A4：`examples/main/uno.config.ts` 仅使用 `qstUiPreset()` 作为 Wind 基础 preset，无 `presetWind4()` 或 `generateUnocssTheme()` 组合；断点使用 `breakpoints`，`W1200:grid-cols-2` 正常生成。
- A5：README 明确说明 `qst-ui-system + UnoCSS` 必须使用 `qstUiPreset()`，不得单独注册 `presetWind3` / `presetWind4`，并说明 `0.4.x -> 0.5.0` 迁移方式。
- A6：`packages/qst-ui-system/package.json` 的 `version` 为 `0.5.0`，`unocss` peer/dev 依赖与 Rollup external 配置一致，锁文件已更新。
- A7：根目录与包内 CHANGELOG 新增 `0.5.0` 记录，包含基于 `presetWind3` 的 preset、main 迁移、命名 spacing 类修复、版本升级与破坏性接入变化。
- A8：`pnpm --filter @itshixun/qst-ui-system typecheck`、`pnpm --filter @itshixun/qst-ui-system build`、`pnpm --filter main test`、`pnpm --filter main build:example` 及必要的 lint/format 检查通过。
