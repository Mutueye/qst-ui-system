# 目标

优化 `examples/main` 的 TypeScript 配置，使其符合当前工具链的最佳实践：

- Vite+ 1.11.1（内置 Vite 8.4.4）
- Vue 3.5.48 + `vue-tsc` 3.4.3
- TypeScript 6.0.3

目标是采用 Vite 8 / Vue / TypeScript 6 当前推荐的 solution-style tsconfig 结构，移除已弃用或已失效的配置，补齐 Vue + Vite + TS 6 推荐编译选项，并确保 `vue-tsc -b`、Vite+ 类型检查、构建和测试均通过。

# 范围

## 目录结构

### 修改

- `examples/main/tsconfig.json` — 改为 solution-style 根配置：`files: []`，引用 `tsconfig.app.json` 与 `tsconfig.node.json`；不再混入应用编译选项。
- `examples/main/tsconfig.node.json` — 改为面向 Node/Vite 配置文件的独立项目配置：NodeNext 模块解析、ES2023 target/lib、`types: ["node"]`、`noEmit: true`、`tsBuildInfoFile` 等；移除 `composite` 与 `allowSyntheticDefaultImports`。
- `examples/main/package.json` — 将 `build:example` 改为 `vue-tsc -b && vp build --mode production`，确保 solution-style 引用的两个项目都被类型检查。
- `examples/main/src/**` — 仅为启用 `verbatimModuleSyntax` 所必需的 type-only import 调整（将纯类型导入改为 `import type`），不改变运行时逻辑。

### 新增

- `examples/main/tsconfig.app.json` — 应用代码配置：Vite/Vue/TS6 推荐选项、`@/*` 路径映射、显式 `types`、`include` 覆盖 `src/**/*.ts`、`src/**/*.tsx`、`src/**/*.vue`、`tsBuildInfoFile` 写入 `node_modules/.tmp`。

### 不修改

- `packages/qst-ui-system/tsconfig.json` 及主题库源码。
- `examples/main/vite.config.ts`、`examples/main/uno.config.ts` 的行为。
- 不新增依赖，不修改 `pnpm-lock.yaml`。

# 决策与约束

- 采用 Vite 8 / Vue TS 当前标准的 solution-style 结构（根 `tsconfig.json` 只负责引用 `tsconfig.app.json` 和 `tsconfig.node.json`）。
- 应用配置保留显式 `strict`、`useDefineForClassFields`、`isolatedModules`；移除 `esModuleInterop`（TS6 已始终启用 interop，且其 `false` 值已弃用）。
- Node 配置使用 `module: "NodeNext"`、`moduleResolution: "NodeNext"`、`target: "ES2023"`、`lib: ["ES2023"]`、`types: ["node"]`、`noEmit: true`；移除 `composite`（solution-style 下无需为配置文件生成声明/JS）与 `allowSyntheticDefaultImports`（TS6 已始终启用）。
- 应用配置启用 `verbatimModuleSyntax`、`moduleDetection: "force"`、`allowImportingTsExtensions`、`jsxImportSource: "vue"`、`forceConsistentCasingInFileNames`；`lib` 调整为 `["ES2022", "DOM", "DOM.Iterable"]` 以匹配 Vite 8 默认浏览器目标；`types` 显式保留 `element-plus/global`、`vite/client`，移除应用不需要的 `vite-plus/test/globals`（测试显式从 `vite-plus/test` 导入）。
- 不启用 `noUnusedLocals`、`noUnusedParameters`、`erasableSyntaxOnly`：现有代码存在未使用回调参数和 enum/参数属性，开启会产生与本任务无关的源码重构。
- 保持 `paths` 使用 `@/*: ["./src/*"]`，不引入已弃用的 `baseUrl`。

# 非目标

- 不调整 `examples/main` 的运行时行为、路由、主题或 UnoCSS 配置。
- 不重构现有 enum、namespace、参数属性或未使用回调参数。
- 不升级依赖版本，不新增 `@vue/tsconfig` 等依赖。
- 不改动 `packages/qst-ui-system` 的 tsconfig 或类型测试配置。
- 不新增测试配置或改变 Vitest 测试范围。

# 验收示例

- [ ] `examples/main/tsconfig.json` 使用 solution-style 结构，仅包含 `files: []` 和对 `tsconfig.app.json`、`tsconfig.node.json` 的引用，不包含应用 `compilerOptions`。
- [ ] `examples/main/tsconfig.app.json` 包含 Vite/Vue/TS6 推荐选项：`module: "ESNext"`、`moduleResolution: "Bundler"`、`target: "ESNext"`、`lib: ["ES2022", "DOM", "DOM.Iterable"]`、`strict: true`、`noEmit: true`、`jsx: "preserve"`、`jsxImportSource: "vue"`、`resolveJsonModule: true`、`isolatedModules: true`、`verbatimModuleSyntax: true`、`moduleDetection: "force"`、`allowImportingTsExtensions: true`、`forceConsistentCasingInFileNames: true`、`skipLibCheck: true`、`paths` 映射 `@/*` 且无 `baseUrl`、`types` 为 `["element-plus/global", "vite/client"]`、`tsBuildInfoFile` 指向 `node_modules/.tmp`、`include` 覆盖 `src` 下 ts/tsx/vue。
- [ ] `examples/main/tsconfig.node.json` 使用 `module: "NodeNext"`、`moduleResolution: "NodeNext"`、`target: "ES2023"`、`lib: ["ES2023"]`、`types: ["node"]`、`noEmit: true`、`verbatimModuleSyntax: true`、`moduleDetection: "force"`、`allowImportingTsExtensions: true`、`forceConsistentCasingInFileNames: true`、`skipLibCheck: true`、`tsBuildInfoFile` 指向 `node_modules/.tmp`，`include` 覆盖 `vite.config.ts` 与 `uno.config.ts`，且不包含 `composite` 或 `allowSyntheticDefaultImports`。
- [ ] `examples/main` 的 tsconfig 文件中不包含 TypeScript 6.0 已弃用的配置项或值，且 `tsc --showConfig`、`vue-tsc -b` 不产生弃用诊断。
- [ ] `examples/main/package.json` 的 `build:example` 使用 `vue-tsc -b && vp build --mode production`，从而同时检查应用与 Node 配置项目。
- [ ] `verbatimModuleSyntax` 启用后，`examples/main/src` 中所有纯类型导入均使用 `import type`，`vue-tsc -b` 无 TS1484 等类型导入错误。
- [ ] `pnpm --filter main build:example` 成功。
- [ ] `pnpm --filter main exec vp check --no-fmt --no-lint` 成功，证明 Vite+ 类型检查兼容 solution-style tsconfig。
- [ ] `pnpm --filter main lint:check` 成功。
- [ ] `pnpm --filter main test` 成功，且测试行为无回归。
- [ ] `vue-tsc -b` 不在 `examples/main` 源码或配置文件目录生成 JS/声明文件；增量信息仅写入 `node_modules/.tmp`。
