# 目标

将仓库内 workspace 包直接使用的 TypeScript 从 `5.4.3` 升级到 `6.0.3`，并完成 TypeScript 6 所需的配置与配套工具兼容调整，确保主题库构建、示例应用类型检查/构建、lint 和测试继续通过。

# 范围

## 兼容性结论

- `typescript@6.0.3` 已发布，声明 Node 引擎为 `>=14.17`，当前 Node 环境满足。
- 现有 `moduleResolution: "Node"` 会被 TS 6 报为 `node10` 弃用错误；`examples/main` 的 `baseUrl` 也会报弃用错误。迁移到 `moduleResolution: "bundler"`，示例删除 `baseUrl` 并保留基于 tsconfig 目录解析的 `paths`。
- `packages/qst-ui-system/tsconfig.json` 未显式设置 `strict`。TS 6 收紧默认类型检查后出现既有代码类型错误；显式设置 `"strict": false` 保持升级前语义。`examples/main` 已启用 `strict`，继续保留严格检查。
- `@typescript-eslint` 7.4 与 `typescript-eslint` 8.21 的 TypeScript peer 范围不支持 6.0.3；升级到 `8.75.0`，其 peer 范围包含 `>=4.8.4 <6.1.0`。
- 现有 `vue-tsc@2.0.7` 在迁移弃用配置后已用 TS 6.0.3 完成示例项目类型检查；本次不升级 `vue-tsc`。
- `@rollup/plugin-typescript@11.1.6` 的 TypeScript peer 为 `>=3.7.0`；保留现有版本并以实际主题库构建验证。

## 目录结构

### 修改

- `packages/qst-ui-system/package.json` — 将 `typescript` 及 TypeScript ESLint 配套依赖升级到兼容版本。
- `examples/main/package.json` — 将 `typescript`、`@typescript-eslint/parser`、`@typescript-eslint/eslint-plugin` 升级到兼容版本。
- `packages/qst-ui-system/tsconfig.json` — 迁移 `moduleResolution`，显式保留升级前非严格类型检查语义。
- `examples/main/tsconfig.json` — 迁移 `moduleResolution`，移除弃用的 `baseUrl`，保留路径别名与严格检查。
- `examples/main/tsconfig.node.json` — 同步迁移 `moduleResolution`。
- `pnpm-lock.yaml` — 更新 workspace 解析结果，确保 TypeScript 锁定为 `6.0.3`。

### 明确不建

- 不升级到 TypeScript 7。
- 不升级 Vue、Vite、Rollup、ESLint、Vitest 等无关主版本。
- 不修改业务运行时行为。
- 不更新 `examples/main/pnpm-lock.yaml`；当前 workspace 安装以根目录 `pnpm-lock.yaml` 为准，该文件不作为本次 workspace 依赖解析来源。

# 非目标

- 不借升级机会重构主题库类型或改变公开 API。
- 不将所有项目强制切换为 TypeScript 严格模式。
- 不处理与 TypeScript 6.0.3 兼容性无关的依赖升级、格式或代码清理。
- 不发布 npm 包，不提交、不合并、不推送。

# 验收示例

- 两个 workspace 包的直接 `typescript` 开发依赖均为 `6.0.3`，安装后的 TypeScript 版本也为 `6.0.3`。
- TypeScript 配置不再依赖已弃用的 `node10` 或 `baseUrl`，也不通过 `ignoreDeprecations` 掩盖 TS 6 配置错误。
- TypeScript ESLint 工具链 peer 支持 `6.0.3`，依赖安装无 TypeScript peer 冲突。
- 主题库可完成构建，示例应用可通过 `vue-tsc` 类型检查和 Vite 构建。
- 仓库 lint 与示例测试通过。
