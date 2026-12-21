# 目标

将 `examples/main` 的 UnoCSS 配置从已弃用的 `presetUno` 迁移到 `presetWind4`，同步主题生成结果和公开类型以兼容 Wind4 主题键与颜色类型，修复 `examples/main/uno.config.ts` 中 `Theme` 赋值的 TypeScript 报错，同时保持现有主题 token 与原子类映射可用。

# 范围

## 修改范围

- `examples/main/uno.config.ts`：将 `presetUno` 替换为 `presetWind4`，改用 Wind4 的 `Theme` 类型，并将断点配置键从 `breakpoints` 调整为 `breakpoint`，保留既有断点名称和数值。
- `packages/qst-ui-system/src/theme/themeForUnocss.ts`：在保留既有公开字段和调用方式的前提下，为 `generateUnocssTheme()` 增加 Wind4 兼容主题字段，并修正 `colors` 的公开类型，使其可赋值给 UnoCSS 的 Wind4 `Theme` / `Colors`。
- `examples/main/test/**`：将 UnoCSS 集成测试从 `presetUno` 迁移到 `presetWind4`，补充 Wind4 主题键、断点、文本、圆角、间距及 extra-color 回归断言。
- `examples/main/tsconfig.node.json`：补充 `skipLibCheck`，避免第三方 `unconfig` 声明文件中的既有 `Args` 错误阻断 `uno.config.ts` 的类型检查。
- `packages/qst-ui-system/type-tests/**`：补充 Wind4 兼容主题字段的公开类型回归断言。
- `README.md`、`packages/qst-ui-system/README.md`、`examples/main/README.md`、`CHANGELOG.md`、`packages/qst-ui-system/CHANGELOG.md`：更新推荐示例与变更说明；若历史兼容说明受影响，保持同步。

## 目录结构

### 修改

- `examples/main/uno.config.ts`：示例应用 UnoCSS 配置入口。
- `packages/qst-ui-system/src/theme/themeForUnocss.ts`：主题到 UnoCSS theme 映射与公开类型。
- `examples/main/test/*.test.ts`：UnoCSS、静态主题 CSS 和 extra-color 回归测试。
- `examples/main/tsconfig.node.json`：Node 侧 TypeScript 检查配置。
- `packages/qst-ui-system/type-tests/*.ts`：公开类型回归测试。
- `README.md`、`packages/qst-ui-system/README.md`、`examples/main/README.md`、`CHANGELOG.md`、`packages/qst-ui-system/CHANGELOG.md`：文档与变更记录。

### 明确不修改

- `examples/main/src/**`：不修改示例应用的页面、业务组件和现有类名用法。
- `packages/qst-ui-system/src/styles/**`：不修改 normalize、Element Plus 覆盖和 CSS layer 规则。
- `packages/qst-ui-system/src/theme/utils.ts`、`theme.ts` 等主题 CSS 生成逻辑：除非 Wind4 兼容确有必要，否则不改动。
- 依赖清单与 lockfile：不升级、降级或新增 UnoCSS 版本。
- 不执行版本发布、Git 提交、推送或 PR。

# 关键决定

1. **兼容策略**：`generateUnocssTheme()` 保留现有 `presetUno/presetMini` 字段（如 `width`、`height`、`fontSize`、`borderRadius`、`lineHeight`）和既有调用签名，同时新增 Wind4 字段：`radius`（由圆角 token 生成）、`text`（由字号 token 生成，值为 `{ fontSize }`）和 `leading`（由默认尺寸生成）；`spacing` 继续承载 Wind4 的间距与尺寸 token，保证 `w-*`、`h-*`、`p-*` 等类可用。
2. **颜色类型**：保持 `colors.primary`、`secondary`、`success`、`warning`、`danger`、`info` 六个主色尺度的精确公开类型，同时补充递归颜色节点的索引签名，使整体赋值给 UnoCSS `Theme` 时不再因 `UnocssColorScale` 缺少索引签名报错。
3. **断点键**：`uno.config.ts` 使用 Wind4 识别的 `breakpoint` 单数键；断点值保持 `sm`、`md`、`lg`、`xl`、`xxl` 及 `W1200`～`W1600` 不变，避免现有响应式类行为变化。
4. **文本映射**：字号 token 只映射 `fontSize`，不凭空引入新的行高 token；保留既有 `text-size-*`/`text-*` 行为，`leading-*` 继续由 `leading` 映射提供。
5. **类型检查**：`examples/main/tsconfig.node.json` 增加 `skipLibCheck`，并用 `tsc -p tsconfig.node.json --noEmit` 验证 `uno.config.ts` 的修复；这不会屏蔽项目自身的 TypeScript 语义检查。
6. **文档**：示例代码统一推荐 `presetWind4`，同时说明保留的 legacy 字段仅用于兼容旧预设。

# 非目标

- 不重构示例应用 UI、主题编辑器或业务状态。
- 不改变主题变量生成、CSS layer 顺序、Element Plus 覆盖或静态 CSS 行为。
- 不引入对 `presetWind4` 之外的 UnoCSS 新依赖或额外运行时依赖。
- 不要求下游项目继续使用 `presetUno`；本变更只保证现有 `generateUnocssTheme` 公共契约不被破坏。
- 不修改构建产物 `dist/**`，不执行发布或 Git 交付。

# 验收示例

- A1：`examples/main/uno.config.ts` 使用 `presetWind4()` 与 `unocss/preset-wind4` 的 `Theme` 类型，且不再出现 `presetUno` 或 `breakpoints` 旧配置键。
- A2：`examples/main/uno.config.ts` 的 `theme` 赋值通过 TypeScript 检查；`tsc -p examples/main/tsconfig.node.json --noEmit` 不再报告截图中的 `Theme`/`colors` 类型错误。
- A3：`generateUnocssTheme()` 输出包含 Wind4 可用的 `radius`、`text`、`leading`、`spacing` 和 `colors`，其返回类型可赋值给 `unocss/preset-wind4` 的 `Theme`；六个主色键的精确类型不丢失。
- A4：在 `presetWind4` 下，`rounded-base`、`text-size-medium`、`text-base`、`leading-component-size`、`p-spacing-sm`、`w-component-size-large`、主色/文字色/背景色/边框色和 extra-color 原子类均生成预期 CSS。
- A5：`uno.config.ts` 中 `sm`～`xxl` 与 `W1200`～`W1600` 断点在 `presetWind4` 下生成对应 `@media` 规则，`W1200:grid-cols-2` 等现有类保持可用。
- A6：`qstUiPreset()` 可与 `presetWind4()` 组合使用，preflight 静态主题 CSS 与 extra-color 映射保持正常；既有 `generateUnocssTheme` 位置参数和旧字段保持兼容。
- A7：`examples/main` 的 UnoCSS 相关测试、`pnpm --filter @itshixun/qst-ui-system typecheck`、`pnpm --filter @itshixun/qst-ui-system build`、`pnpm --filter main test` 和 `pnpm --filter main build:example` 均通过。
- A8：README 中的 UnoCSS 示例统一使用 `presetWind4`，CHANGELOG 记录本次迁移和兼容性调整；未修改示例业务源码、主题 CSS 规则或依赖版本。
