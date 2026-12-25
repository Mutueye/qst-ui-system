<comet-ambient-resume>
<!-- Managed by Comet. Edits inside this block may be replaced by comet init/update. -->
<!-- Contract: comet.resume_probe.v2 -->

## Comet Ambient Resume

在这个仓库中，开始处理需要改动或调查的任务前，如果可能存在活跃 Comet workflow，把当前用户请求传入只读探针：`comet resume-probe . --stdin --json`。

- 如果用户通过宿主明确调用任意 Comet Skill（例如 `@comet`、`/comet`、`@comet-native` 或 `/comet-hotfix`），显式调用优先于本恢复协议；不要运行 resume probe，直接进入被调用的 Skill。
- 如果用户通过宿主明确调用的是非 Comet 的 Skill 或斜杠命令，任务意图已由该调用明确：不要运行 resume probe，直接执行该 Skill。
- 如果你正在 Comet 流程内（包括正在等待用户回复你在流程中提出的问题），不要运行 resume probe；把这类回复（例如方案/选项选择）当作当前 change 的继续，直接按用户的选择推进。
- 只信任返回的 `workflow`、`skill` 和 `entrySource`；它们只由项目配置或无配置兼容回退决定。不得扫描或切换另一套 workflow。
- 如果 probe 返回 `auto_resume`，简短说明选中的 active change，并进入 `nextCommand` 指向的永久入口。不要把状态命令当作恢复入口直接推进。
- 如果 probe 返回 `ask_user`，只问一个简短问题并等待用户回复。
- `reasonCode: ambient-resume-confirmation-required` 表示发现了相关 change，但本会话尚未确认进入。展示名称和阶段，询问本次是否继续该流程；收到确认后直接加载返回的 `skill`，无需再次扫描。拒绝时按普通任务处理，保留原 change、selection、批准和阶段写入约束。
- 如果当前请求未明确调用 Comet Skill，且 probe 返回 `out_of_scope` 或 `none`，不要进入 Comet workflow。
- `out_of_scope` 或 `none` 只表示不要因为这个新请求进入 Comet workflow；它绝不表示要暂停或退出一个已在进行的 Comet 流程。
- 如果配置或状态无效且没有 `nextCommand`，停止并报告原因；不要猜测另一个 workflow。
- 不能只因为存在 active change 就把无关任务挂到该 change。Native 的未提交改动由 Native 入口检查，不由探针自动归因。
</comet-ambient-resume>

<!-- CODEGRAPH_START -->

## CodeGraph

In repositories indexed by CodeGraph (a `.codegraph/` directory exists at the repo root), reach for it BEFORE grep/find or reading files when you need to understand or locate code:

- **MCP tool** (when available): `codegraph_explore` answers most code questions in one call — the relevant symbols' verbatim source plus the call paths between them, including dynamic-dispatch hops grep can't follow. Name a file or symbol in the query to read its current line-numbered source. If it's listed but deferred, load it by name via tool search.
- **Shell** (always works): `codegraph explore "<symbol names or question>"` prints the same output.

If there is no `.codegraph/` directory, skip CodeGraph entirely — indexing is the user's decision.
<!-- CODEGRAPH_END -->

## 用户偏好

- 编写样式优先使用 UnoCSS 原子类；scoped SCSS 仅作兜底（如 `::v-deep` 深度覆盖、伪类、复杂选择器）。

---

## 项目概览

qst-ui-system：QST 前端 UI 基础库 monorepo（pnpm workspaces，`packages/*` + `apps/*`）。

对接设计端定制的主题规范（颜色/间距/圆角/边框等），生成基于 element-plus CSS 变量的主题配置，并适配 UnoCSS 等 CSS 框架；附带 normalize 等全局样式。设计端通过主题编辑器导出 JSON 主题列表，前端调用 `initQstTheme()` 注入主题样式。

## 目录结构

- `packages/qst-ui-system/` — 主题库本体，发布为 `@itshixun/qst-ui-system`（产物 `dist/index.common.js` / `dist/index.es.js`）。
  - 入口 `src/index.ts`，导出 `src/theme/`：`defaultThemeList`、`theme`（`initQstTheme` 等）、`themeForUnocss`、`types`、`utils`。
  - `src/styles/scss/`（`normalize.scss`、`override_element_plus.scss`）经 sass 编译为 `src/styles/css/`。
  - 构建：Rollup 输出 cjs + es（terser 压缩），外部依赖仅 `color2k`。
- `apps/theme-editor/` — Vue 3 + Vite + UnoCSS 主题编辑器应用（包名 `@itshixun/theme-editor`），依赖 workspace 内的 `@itshixun/qst-ui-system`，组件测试用 vitest（jsdom）。
- `docs/comet/` — Comet 工作流产物（changes、brief 等）。
- `.agents/skills/` — Comet 相关 skills（comet、comet-native 等）。

## 常用命令

根目录：

- `pnpm build` — 构建全部 workspace 包（主题库：sass 编译样式 + Rollup）。
- `pnpm dev` — 先构建，再并行启动各包 dev。
- `pnpm lint` — 各包依次 lint（simple-git-hooks pre-commit 同样执行）。
- `pnpm pub` — 构建并发布 `@itshixun/qst-ui-system`。
- 注意：根目录 `pnpm test` 是占位脚本（直接报错退出）；真实测试在 `apps/theme-editor` 下运行。

`packages/qst-ui-system/`：

- `pnpm build` / `pnpm watch` — 样式编译 + Rollup 构建。
- `pnpm lint`（lint-staged → eslint --fix）、`pnpm format`（prettier --write）、`pnpm lint:es:check`、`pnpm lint:style:check`（stylelint）。
- `pnpm pub` — 构建并 `npm publish`。

`apps/theme-editor/`：

- `pnpm dev` — Vite dev server。
- `pnpm build:example` — vue-tsc 类型检查 + vite build。
- `pnpm test` — vitest run（`test:coverage` / `test:watch` 可用）。

## 约定

- 包管理用 pnpm（workspace）；示例包标注 `packageManager: pnpm@8.3.0`。
- 主题库样式只改 `src/styles/scss/`，css 为编译产物；新增样式需同步考虑 sass 编译。
- 发布前确保 `pnpm build` 与 `pnpm lint` 通过（pre-commit 会自动 lint）。
