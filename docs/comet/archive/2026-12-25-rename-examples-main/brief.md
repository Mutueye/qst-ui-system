# 目标

将主题编辑器应用目录从 `examples/main` 迁移为 `apps/theme-editor`，并将应用包名由 `main` 修改为 `@itshixun/theme-editor`，同步更新 monorepo 工作区配置与仓库内当前生效的路径/包名引用，保持应用构建、测试与 lint 行为可用。

# 范围

## 目录结构

- 修改（移动）：`examples/main/` → `apps/theme-editor/`（使用 `git mv` 保留 Git 历史；`examples/` 空目录移除）。
- 修改：`apps/theme-editor/package.json` — `"name"` 由 `"main"` 改为 `"@itshixun/theme-editor"`。
- 修改：`apps/theme-editor/vite.config.ts` — 构建 `outDir` 改为明确的 `../../dist/theme-editor`（避免 scoped 包名 `${npm_package_name}` 产生 `dist/@itshixun/theme-editor` 嵌套目录）。
- 修改：`pnpm-workspace.yaml` — `packages` 中 `'examples/*'` 改为 `'apps/*'`。
- 修改：`pnpm-lock.yaml` — 通过 pnpm 安装/更新锁文件，将 importer `examples/main` 更新为 `apps/theme-editor`。
- 修改：`vite.config.ts`（根目录）— lint/fmt 的 `ignorePatterns`、`overrides.files` 中 `examples/main/...` 改为 `apps/theme-editor/...`。
- 修改：`.vscode/qst-ui-system.code-workspace` — 文件夹 `name`/`path` 与 `unocss.root` 改为 `apps/theme-editor`。
- 修改：`AGENTS.md`、`CLAUDE.md` — workspace 说明改为 `packages/*` + `apps/*`，`examples/main` 路径改为 `apps/theme-editor`。

## 关键决定

- 包名使用 `@itshixun/theme-editor`；后续按包名过滤命令使用 `pnpm --filter @itshixun/theme-editor ...`（或 `--filter theme-editor`）。
- 构建产物输出目录定为仓库根目录下 `dist/theme-editor`（替代原 `dist/main`）。

# 非目标

- 不修改 `apps/theme-editor/src/` 内的业务逻辑、主题编辑功能、路由或页面样式。
- 不修改 `packages/qst-ui-system` 的源码、导出或版本。
- 不改写历史记录文件中的旧路径/旧包名文字：`CHANGELOG.md`、`packages/qst-ui-system/CHANGELOG.md`、`docs/comet/archive/**` 及 Comet 项目记忆历史条目。
- 不执行 git push、PR、npm 发布或 GitHub Pages 部署。

# 验收示例

- 仓库存在 `apps/theme-editor/` 且不再存在 `examples/main`；Git 识别为文件移动/重命名。
- `apps/theme-editor/package.json` 的 `name` 为 `@itshixun/theme-editor`；`pnpm-workspace.yaml` 包含 `apps/*` 且不包含 `examples/*`；`pnpm-lock.yaml` importer 为 `apps/theme-editor`；`pnpm install` 与 `pnpm build` 通过。
- 根 `vite.config.ts`、`.vscode/qst-ui-system.code-workspace`、`AGENTS.md`、`CLAUDE.md` 中无残留 `examples/main` 或指向旧目录的 `examples/*` 引用。
- 构建产物输出到根目录 `dist/theme-editor`（不是 `dist/main` 或 `dist/@itshixun/theme-editor`）。
- `pnpm --filter @itshixun/theme-editor build:example`、`pnpm --filter @itshixun/theme-editor test`、`pnpm --filter @itshixun/theme-editor lint:check` 在迁移后全部通过。
