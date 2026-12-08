# 目标

根据仓库当前真实代码与配置，同步更新根目录 AGENTS.md 与 CLAUDE.md，使两份文档准确反映项目现状（结构、技术栈、构建与验证方式、工作流约定），并与现有托管块（Comet ambient-resume）和用户偏好保持一致。

# 范围

## 目录结构

### 修改

- `AGENTS.md` — 同步项目说明：技术栈（Vue 3 + TypeScript + Rollup + Sass + UnoCSS + pnpm monorepo）、目录职责（packages/qst-ui-system 主题库、examples/main Vue3 示例应用、docs/comet 工作流产物）、构建与验证命令；保留 CodeGraph 指令块、用户偏好（UnoCSS 原子类优先）与 Comet ambient-resume 托管块。
- `CLAUDE.md` — 当前仅有 Comet 托管块，补充与 AGENTS.md 一致的项目说明（不含宿主特有指令）。

### 明确不建

- 不改任何源码、配置、构建脚本。
- 不删除或重写 Comet 托管块内容（comet init/update 管理）。

# 非目标

- 不新增测试、不运行构建发布。
- 不修改 README.md、docs/comet 下其他产物。

# 验收示例

- 根目录 AGENTS.md 与 CLAUDE.md 均包含与当前仓库一致的项目结构与技术栈描述（pnpm monorepo；packages/qst-ui-system 为 @itshixun/qst-ui-system 主题库，入口 src/index.ts，Rollup 构建；examples/main 为 Vue3 + Vite + UnoCSS 示例）。
- 两份文档列出的构建与验证命令与 package.json 实际 scripts 一致（根目录 pnpm build / pnpm lint；examples/main 使用 vitest），不存在文档声称但仓库不存在的命令。
- AGENTS.md 保留 CodeGraph 指令块、UnoCSS 原子类优先的用户偏好、Comet ambient-resume 托管块；CLAUDE.md 保留 Comet 托管块。
- 除 AGENTS.md、CLAUDE.md 及本 change 的 Comet 产物外，仓库其他文件无改动。
