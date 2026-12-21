# 目标

发布 `@itshixun/qst-ui-system` 0.4.6：

- 将包版本从 `0.4.5` 升级到 `0.4.6`。
- 将根目录与包内 `CHANGELOG.md` 的 `Unreleased` 段落更新为 `0.4.6 - 2026-12-21`，并补齐自 0.4.5 以来的变更内容。
- 仅在现有 README 与 0.4.6 实际行为不一致时更新 README；当前 README 已包含未发布能力说明，无版本号硬编码，预计无需修改。

# 范围

## 目录结构

### 修改

- `packages/qst-ui-system/package.json` — 将 `version` 从 `0.4.5` 更新为 `0.4.6`。
- `CHANGELOG.md` — 将 `Unreleased` 替换为 `0.4.6 - 2026-12-21`，保留已有新增/修复/变更条目，补充版本升级与 `examples/main` TypeScript 配置调整说明。
- `packages/qst-ui-system/CHANGELOG.md` — 与根目录 `CHANGELOG.md` 保持完全一致，确保发布包包含同一份变更记录。

### 不修改

- `README.md`、`packages/qst-ui-system/README.md` — 当前已记录 TypeScript 类型、主题运行时加固、UnoCSS `presetWind4` 兼容和主题数据校验等变更，且未硬编码版本号；除非核对发现遗漏或矛盾，否则不修改。
- 包源码、测试、依赖、`pnpm-lock.yaml` 与构建产物 — 本次仅发布版本与变更记录，不改变运行时行为。

# 非目标

- 不发布 npm 包，不创建 Git tag，不提交、合并、推送或创建 PR。
- 不重构主题库代码，不修改示例业务行为，不升级依赖。
- 不改写 0.4.5 及更早版本的既有变更记录。

# 决策与约束

- 发布日期采用当前日期 `2026-12-21`，沿用既有格式 `## 0.4.6 - 2026-12-21`。
- 0.4.6 变更记录覆盖自 0.4.5 以来的实际产品变更：TypeScript 类型与主题运行时加固、UnoCSS `presetWind4` 主题映射适配，以及 `examples/main` solution-style TypeScript 配置调整。
- 根目录与包内 `CHANGELOG.md` 必须保持字节级一致；`README.md` 同理仅在需要修改时同步。
- 保留 `CHANGELOG.md` 既有条目的结构、语言和格式，不留下空的 `Unreleased` 段落。

# 验收示例

- [ ] `packages/qst-ui-system/package.json` 的 `version` 为 `0.4.6`，文件仍为合法 JSON。
- [ ] 根目录与包内 `CHANGELOG.md` 均不再包含 `## Unreleased`，并新增 `## 0.4.6 - 2026-12-21`。
- [ ] 0.4.6 段落保留自 0.4.5 以来的全部实际变更，并包含版本升级至 `0.4.6` 的说明；`examples/main` 的 solution-style TypeScript 配置调整有对应变更记录。
- [ ] 根目录与包内 `CHANGELOG.md` 内容一致，且历史版本条目未被改写。
- [ ] README 与实际实现一致；若无需更新则保持不变。
- [ ] 包配置可正常读取，相关构建/检查命令通过，`git diff --check` 无空白错误。
