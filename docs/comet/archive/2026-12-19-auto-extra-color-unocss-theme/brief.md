# 目标

让 `generateUnocssTheme` 能自动读取主题配置中的 `ThemeCategory.ExtraColor` token，并生成对应的 UnoCSS `theme.colors.extra` 映射；调用方在 `ThemeConfig` 中声明自定义附加色后，不再需要额外维护和传入 `extraColorConfig`。`qstUiPreset` 使用传入的 `themeList` 时也自动具备同样能力，同时保持现有 UnoCSS API 兼容。将 `@itshixun/qst-ui-system` 从 `0.4.3` 升级到下一个 SemVer patch 版本 `0.4.4`，并同步更新 README 与 CHANGELOG。

# 范围

## 修改

### `packages/qst-ui-system/src/theme/types.ts`

- 调整 `ThemeTokenConfig`，使 `ThemeCategory.ExtraColor` 支持任意字符串 key 到颜色字符串的映射（`Record<string, string>`），保证 `ThemeConfig` 能清晰声明自定义附加色。
- 其余 token 类别的类型和行为保持不变。

### `packages/qst-ui-system/src/theme/themeForUnocss.ts`

- 新增 `GenerateUnocssThemeOptions`，支持 `namespace`、`themeList` 和可选补充的 `extraColorConfig`。
- `generateUnocssTheme` 支持 options 形式：`generateUnocssTheme({ namespace, themeList, extraColorConfig })`。
- 传入 `themeList` 时，遍历所有主题的 light/dark `ThemeConfig`，取并集收集 `ThemeCategory.ExtraColor` 的所有 key，生成 `colors.extra[key] = var(<namespace>-extra-color-<key>)`；不要求再传 `extraColorConfig`。
- 未传 `themeList` 时以 `defaultThemeList` 作为自动来源。显式传入 `extraColorConfig` 时，将其 key 与自动收集的 key 合并去重，作为兼容和运行时动态颜色的补充入口。
- 保持旧位置参数调用兼容：`generateUnocssTheme()`、`generateUnocssTheme('--el')`、`generateUnocssTheme('--el', { brand: '' })`。
- `qstUiPreset` 将 `themeList` 传给 `generateUnocssTheme`，从主题配置自动生成 extra 颜色映射；`extraColorConfig` 继续作为可选补充。

### `examples/main/test/unocss-extra-colors.test.ts`

- 新增测试，覆盖：
  - `defineTheme` 在 `ThemeConfig` 中声明 `extra-color` 后自动生成映射；
  - light-only、dark-only、多主题配置的 key 并集；
  - 自定义 `namespace` 下的 CSS 变量值；
  - 旧位置参数与 `extraColorConfig` 兼容、和自动 key 合并去重；
  - `qstUiPreset({ themeList })` 自动映射，并通过 UnoCSS `createGenerator` 验证 `bg-extra-*`、`text-extra-*`、`border-extra-*` 类输出。

### `examples/main/uno.config.ts`

- 使用 options 形式调用 `generateUnocssTheme({ themeList: defaultThemeList })`，在示例构建和类型检查中验证新的公开签名；继续保留 `generateUnocssTheme` 和 `qstUiThemeCss`，不切换为 `qstUiPreset`。

### `packages/qst-ui-system/package.json`

- 将 `@itshixun/qst-ui-system` 版本从 `0.4.3` 升级到 `0.4.4`，作为本次新能力的 patch 版本升级。
- 若版本变更导致 workspace lockfile 或包内构建产物发生变化，按仓库既有规则同步；不执行 npm 发布。

### `README.md`、`packages/qst-ui-system/README.md`

- 更新 UnoCSS 章节，说明从 `ThemeConfig` 的 `extra-color` 自动生成映射的推荐写法，以及 `extraColorConfig` 仅作为缺失 key 的可选补充/旧写法。
- 更新 Token 与原子类对照表中的 `extra-color` 行，保持根目录与包内文档一致。

### `CHANGELOG.md`、`packages/qst-ui-system/CHANGELOG.md`

- 在顶部新增 `0.4.4 - 2026-12-19` 版本条目，记录 `generateUnocssTheme` 和 `qstUiPreset` 自动识别 `ThemeConfig` 中 `extra-color` key、保持旧 API 兼容及版本升级。
- 保持根目录与包内 CHANGELOG 一致。

# 非目标

- 不修改 `extra-color` 的 CSS 变量命名规则或 `generateCssVarList` 的生成逻辑。
- 不删除 `extraColorConfig`，不破坏现有 `generateUnocssTheme` 位置参数调用。
- 不为构建期 `themeList` 中不存在的运行时动态颜色自动生成 UnoCSS key；这类 key 仍需通过 `extraColorConfig` 补充。
- 不修改默认主题数据，不新增依赖。
- 不执行 npm 发布、git push 或创建 PR。

# 关键决定

- 自动来源使用 `UITheme[]`（每个主题同时包含 light/dark `ThemeConfig`），因为 UnoCSS 构建期需要跨主题、跨模式的 key 并集；同一 key 只注册一次，变量值仍由主题 CSS 定义。
- `generateUnocssTheme` 采用 options 对象作为新推荐签名，并与旧位置参数签名并存；`qstUiPreset` 直接复用其 `themeList`。
- `extraColorConfig` 保留为可选补充，用于兼容旧调用以及构建期无法枚举的运行时颜色 key。
- 自动提取只关心 `extra-color` 的 key，不把主题中的具体颜色值写入 UnoCSS theme；UnoCSS 仍输出 CSS 变量引用，保持主题切换能力。
- 版本按 SemVer patch 从 `0.4.3` 升至 `0.4.4`，CHANGELOG 使用对应版本与日期，README/CHANGELOG 在根目录与包内同步更新。

# 验收示例

- A1：`ThemeTokenConfig<ThemeCategory.ExtraColor>` 支持任意字符串 key 的颜色映射，`defineTheme` 可在 `base`、`light`、`dark` 中声明自定义 `extra-color`，库构建通过。
- A2：`generateUnocssTheme({ themeList })` 自动收集 themeList 中所有主题、light/dark 模式内 `ThemeCategory.ExtraColor` 的 key 并集，生成 `colors.extra[key]` 为 `var(<namespace>-extra-color-<key>)`；不传 `extraColorConfig` 也能生成对应原子类映射。
- A3：`generateUnocssTheme` 的 options 形式支持 `namespace`、`themeList`、`extraColorConfig`；未传 `themeList` 时自动使用 `defaultThemeList`；显式 `extraColorConfig` 的 key 与自动 key 合并去重。
- A4：旧调用 `generateUnocssTheme()`、`generateUnocssTheme('--el')`、`generateUnocssTheme('--el', { brand: '' })` 保持兼容，已有主题映射行为不变。
- A5：`qstUiPreset({ themeList })` 自动生成 `preset.theme.colors.extra`，无需传 `extraColorConfig`；通过 UnoCSS generator 生成的 `bg-extra-*`、`text-extra-*`、`border-extra-*` 使用对应 CSS 变量。
- A6：`packages/qst-ui-system/package.json` 版本为 `0.4.4`，根目录与包内 `CHANGELOG.md` 顶部均有 `0.4.4 - 2026-12-19` 条目，根目录与包内 `README.md` 内容同步且说明新用法与兼容方式。
- A7：包构建、示例测试、示例类型检查/构建和 lint 通过；未执行 npm 发布。
