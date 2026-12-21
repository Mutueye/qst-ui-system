# 目标

核实 `examples/main/uno.config.ts` 使用 `presetWind4` 时，`@itshixun/qst-ui-system` 的 `generateUnocssTheme()` 生成配置是否兼容 `presetWind4`，并给出基于源码、类型检查和实际 CSS 生成的结论。若发现真实兼容性缺口，做最小修复；若当前实现已兼容，则不改源码。

# 范围

- 核对 `examples/main/uno.config.ts` 的 `presetWind4`、`Theme` 类型和 `breakpoint` 配置。
- 核对 `generateUnocssTheme()` 的 Wind4 主题字段映射及旧字段兼容性。
- 运行包类型检查、示例配置类型检查和 UnoCSS CSS 生成测试。
- 仅在发现实际兼容性缺口时修改对应源码、测试和文档。

## 目录结构

- `examples/main/uno.config.ts` — 检查 Wind4 配置和断点写法；当前无需修改。
- `packages/qst-ui-system/src/theme/themeForUnocss.ts` — 检查 Wind4 主题映射；当前无需修改。
- `examples/main/test/unocss-extra-colors.test.ts` — 复用 Wind4 映射与 CSS 生成回归测试；必要时补充。
- `packages/qst-ui-system/type-tests/` — 复用主题类型兼容性测试；必要时补充。

# 非目标

- 不迁移或替换 UnoCSS 预设，不改主题 CSS 生成逻辑，不升级依赖版本，不改示例业务源码。

# 验收示例

- `generateUnocssTheme()` 的返回配置可赋值给 `unocss/preset-wind4` 的 `Theme`，且 `examples/main/uno.config.ts` 的 `theme` 类型检查通过。
- `presetWind4()` 下，QST 主色、`extra-color`、`rounded-base`、`text-size-medium`、`leading-component-size`、`p-spacing-sm`、`w-component-size-large` 以及自定义断点生成预期 CSS。
- `presetUno` 兼容字段与旧位置参数调用保持可用。
- `pnpm --filter @itshixun/qst-ui-system typecheck`、`pnpm --filter main exec tsc -p tsconfig.node.json --noEmit --pretty false`、`pnpm --filter main exec vp test run test/unocss-extra-colors.test.ts test/static-theme-css.test.ts` 均通过。
