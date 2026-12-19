# 目标

将 `/examples/main` 从 Vite 5.2.7 + Vitest 1.4.0 升级到 Vite+ 最新稳定兼容版本 `vite-plus@1.11.1`，完整迁移到 Vite+ 工具链（Vite/Rolldown、Vitest、Oxlint、Oxfmt），同时把 `/examples/main` 的应用运行依赖升级到各自最新兼容版本；保持现有主题示例功能、测试断言、持久化 key、代理/环境配置和构建产物行为不变。

# 范围

## 现状与事实

- 当前 `/examples/main` 使用 Vite `^5.2.7`、Vitest `^1.4.0`、`@vitest/coverage-c8` `^0.33.0`、`@vitejs/plugin-vue` `^5.0.4`、`unocss` `^0.58.8`、`vue-tsc` `^2.0.7`、`@types/node` `^20.12.2`、ESLint 8、Prettier 3、Stylelint 16。现有 `pnpm --filter main test`（18/18）、`pnpm --filter main lint:style:check` 和 `pnpm --filter main build:example` 在 Vite 5 基线下通过。
- 当前 Node.js 为 `24.22.3`，满足 Vite+ 1.11.1 的 Node 要求 `^22.18.0 || ^24.11.0 || >=26.0.0`。
- `vite-plus@1.11.1` 为当前 npm `latest` 稳定版本，内置 Vite 核心 `@voidzero-dev/vite-plus-core@8.4.4001`（Vite 8.4.4）、Vitest `5.1.2`、Oxlint `1.98.0`、Oxfmt `0.83.0`；不使用预览版。
- Vite+ 迁移前置要求是项目先升级到 Vite 7+ 和 Vitest 4+。已在临时副本验证：升级到 Vite `7.3.8` + Vitest `4.1.12` + `@vitest/coverage-v8` `4.1.12` 后，18 个测试通过；随后 `vp migrate --no-interactive` 可由 Vite+ `1.11.1` 完成迁移。
- Vite+ 迁移必须在 workspace root 执行，不能单独迁移 workspace member。迁移会在仓库根目录生成 `vite.config.ts`，更新 `pnpm-workspace.yaml` 的 catalog/overrides 和根依赖；`/examples/main` 的脚本、配置和测试 import 会被改写为 `vite-plus` / `vite-plus/test`。现有 ESLint/Prettier 位于包级目录，迁移器只给出手动迁移警告。
- Vite+ 的 `vp test` 默认单次运行，watch 必须显式使用 `vp test watch`；迁移自动把 `test:watch` 写成 `vp test` 会改变原 watch 语义，需要在迁移后修正。
- 最新兼容周边版本已通过临时副本测试：`@vitejs/plugin-vue@6.1.2`、`unocss@66.14.0`、`vue-tsc@3.4.3`、`@types/node@24.19.5`、`@vitest/coverage-v8@5.1.2`、`@vue/test-utils@2.6.0`；当前 `sass@1.72.0` 满足 Vite 核心 peer 要求，`typescript@6.0.3` 满足 Vite+ / vue-tsc 支持范围。
- 应用运行依赖最新兼容版本已验证：`vue@3.5.48`、`vue-router@5.7.5`、`pinia@4.1.1`、`element-plus@2.14.10`、`@vueuse/core@15.1.0`、`@vueuse/head@2.0.0`、`axios@1.22.0`、`lodash-es@4.18.1`、`color2k@2.2.0`、`mitt@3.0.1`、`vanilla-colorful@0.7.2`、`@iconify-json/line-md@1.2.16`、`@iconify-json/mdi@1.2.3`；测试、覆盖率、类型检查和构建均通过。
- `pinia-plugin-persist@1.0.0` 的 peer 限制为 Pinia `^2.0.0`，无法兼容 Pinia 4。采用维护中的 `pinia-plugin-persistedstate@4.7.1`，其默认存储格式与现有 `qst-theme` localStorage 数据兼容；`pinia@4.1.1` 还要求 `@vue/devtools-api@8.2.1` 作为非可选 peer，需要作为直接依赖安装。
- 当前根目录无 `packageManager` 声明；`/examples/main/package.json` 中过期的 `packageManager: "pnpm@8.3.0"` 会让在包目录执行 Corepack pnpm 时使用与 pnpm 12 lockfile 不兼容的 8.3.0。实施时在根 `package.json` 固定 `packageManager: "pnpm@12.30.1"` 并移除成员级过期字段。
- `examples/main/pnpm-lock.yaml` 是旧独立项目的 `lockfileVersion 6.0` 遗留文件，和 workspace 根 `pnpm-lock.yaml` 并存且版本已过期；本次删除该嵌套锁文件，统一使用根锁文件。
- 根 pre-commit 使用 `simple-git-hooks` 执行 `pnpm -r --workspace-concurrency=1 lint`；Vite+ 迁移文档说明现有 hook 工具保持不动。`/examples/main` 内的 `lint-staged` 配置未被根 hook 使用，并在迁移 ESLint/Prettier 后失效，本次移除该包级配置和依赖；根 `simple-git-hooks` 保持不变。

## 目录结构

### 修改

- `package.json`（workspace root）
  - 按迁移结果加入根 `vite-plus` 开发依赖（catalog），固定 `packageManager: "pnpm@12.30.1"`，保留现有 `simple-git-hooks` 与 workspace scripts。
- `pnpm-workspace.yaml` / `pnpm-lock.yaml`
  - 写入 Vite+ 1.11.1 的 `vite`、`vitest`、`vite-plus`、`@vitest/coverage-v8` catalog 与 `vite@*`、`vitest@*` overrides；保留现有 `allowBuilds`、`minimumReleaseAgeExclude` 策略并刷新根锁文件。
- `vite.config.ts`（workspace root，迁移生成并手动完善）
  - 保存根级 `lint`/`fmt` 配置；`lint` 使用 TypeScript 与 Vue 插件、`vite-plus/prefer-vite-plus-imports` 规则、`typeAware: true`、`typeCheck: true`，通过 `ignorePatterns`/overrides 约束到 `/examples/main`；`fmt` 迁入原 Prettier 选项并显式设置 `printWidth: 100`、`sortPackageJson: false`；通过 `ignorePatterns` 排除 `packages/qst-ui-system`、`docs`、`dist`、`coverage`，不改变 `packages/qst-ui-system` 的 ESLint/Prettier 行为。
- `examples/main/package.json`
  - 依赖切换到 Vite+ catalog：`vite-plus`、`vite`（core alias）、`vitest`、`@vitest/coverage-v8`；升级兼容周边依赖：`@vitejs/plugin-vue ^6.1.2`、`unocss ^66.14.0`、`vue-tsc ^3.4.3`、`@types/node ^24.19.5`、`@vue/test-utils ^2.6.0`。
  - 应用运行依赖升级到已确认的最新兼容版本：`vue ^3.5.48`、`vue-router ^5.7.5`、`pinia ^4.1.1`、`@vue/devtools-api ^8.2.1`、`pinia-plugin-persistedstate ^4.7.1`（替换 `pinia-plugin-persist`）、`element-plus ^2.14.10`、`@vueuse/core ^15.1.0`、`@vueuse/head ^2.0.0`、`axios ^1.22.0`、`lodash-es ^4.18.1`、`color2k ^2.2.0`、`mitt ^3.0.1`、`vanilla-colorful ^0.7.2`、`@iconify-json/line-md ^1.2.16`、`@iconify-json/mdi ^1.2.3`。
  - 脚本迁移：`dev`/`dev:prod`/`dev:local` 使用 `vp dev`，`build:example` 使用 `vue-tsc && vp build --mode production`，`preview` 使用 `vp preview`，`test`/`test:coverage`/`test:update`/`test:watch` 使用对应 `vp test` 命令并修正 `test:watch` 为 `vp test watch`；`lint`/`lint:check` 改用 `vp lint --fix src/` / `vp lint src/`；`format`/`format:check` 改用 `vp fmt` / `vp fmt --check`。
  - 删除已被 Vite+ 替代的 ESLint/Prettier 依赖、`lint-staged` 依赖与配置；保留 Stylelint 依赖及 `lint:style`、`lint:style:check` 脚本；移除成员级过期 `packageManager`。
- `examples/main/vite.config.ts`
  - `defineConfig`/`loadEnv`/`lazyPlugins` 从 `vite-plus` 导入；插件列表使用 `lazyPlugins`；保留 `loadEnv` 的环境目录加载、`server.proxy`、`base`、Vue compilerOptions、UnoCSS 配置和 `test` 配置（jsdom、globals、setupFiles）。
  - 保持 `build:example` 输出到 `../../dist/main`，并在 `npm_package_name` 缺失时为直接运行 `vp build` 提供稳定默认包名 `main`，避免生成 `dist/undefined`。
- `examples/main/tsconfig.json`
  - 将测试全局类型引用从 `vitest/globals` 更新为 `vite-plus/test/globals`；保留 `element-plus/global`、`vite/client`；依赖 `pinia-plugin-persistedstate` 自身的类型声明，不再需要旧 `pinia-plugin-persist` 的 paths 映射。
- `examples/main/test/*.ts`
  - 将符合条件的 `vitest` import 改写为 `vite-plus/test`；保持断言、测试数量和覆盖范围不变。
- `examples/main/src/store/index.ts`
  - 将 `pinia-plugin-persist` 替换为 `pinia-plugin-persistedstate` 并注册插件。
- `examples/main/src/store/theme.ts`
  - 将 `persist` 配置改为 `pinia-plugin-persistedstate` 的 `{ key: LSThemeKey, storage: localStorage }`，保持持久化 key `qst-theme` 和已有 localStorage 数据格式兼容。
- `examples/main/src/modules/themeEditor/views/composables/useThemeConfigList.ts`
  - 以 `void nextTick(...)` 明确忽略 Promise，满足 Oxlint `typescript(no-floating-promises)`，行为不变。
- `examples/main/src/utils/formRules.ts`
  - 去除可选参数类型中冗余的 `| undefined`，满足 Oxlint `typescript(no-duplicate-type-constituents)`，类型语义不变。
- `examples/main/.gitignore`
  - 使用迁移结果（包含 `.vitest/` 产物忽略项）。

### 删除

- `examples/main/.eslintrc.cjs`、`examples/main/.eslintignore`、`examples/main/.prettierrc.cjs`：迁移到根 `vite.config.ts` 的 Oxlint/Oxfmt 配置后不再使用。
- `examples/main/pnpm-lock.yaml`：旧独立项目遗留的 lockfileVersion 6.0，workspace 统一使用根 `pnpm-lock.yaml`。
- `examples/main` 中指向 `pinia-plugin-persist` 的引用，以及旧 ESLint/Prettier/lint-staged 配置。

### 明确不建

- 不迁移 `packages/qst-ui-system` 的 Rollup 库构建、ESLint/Prettier 配置或发布流程，也不修改其业务源码。
- 不修改业务 UI、主题 token、主题生成算法、测试断言语义或路由/页面行为；仅为兼容最新依赖做必要的配置与类型修正。
- 不迁移 CI/Docker/远程缓存/发布流程；保留根 `simple-git-hooks` 策略；不执行 commit、push、PR 或发布。
- 不新增与本次升级无关的重构或功能。

## Source coverage

来源覆盖边界：用户提供的 `https://viteplus.dev/` 落地页及其 Setup prompt 指向的 Vite+ 现有项目迁移/升级相关官方文档（`llms-full.txt` 中的 `/guide`、`/guide/local-cli`、`/guide/migrate`、`/guide/migrate-rules`、`/guide/vitest-v5`、`/guide/upgrade-project`、`/guide/check`、`/guide/lint`、`/guide/fmt`、`/guide/test`、`/guide/dev`、`/guide/build`、`/guide/monorepo`、`/guide/package-management/package-manager-selection`、`/guide/env`、`/guide/upgrade`、`/config`、`/config/check`、`/config/lint`、`/config/fmt`、`/config/test`、`/config/build`），以及迁移 prompt 外链的 Vitest 5 上游迁移指南；另含用户对 Q1/Q2 的明确选择。库打包 `pack`/tsdown、tsx/ts-node、完整 package-manager 转发子命令、CI/Docker/远程缓存等章节与本目标无关，未纳入覆盖边界。

| 来源条目与位置 | 读取状态 | 需要保留的内容 | Spec 位置 | 验收 ID | 覆盖状态 | 理由或替代关系 |
| --- | --- | --- | --- | --- | --- | --- |
| S1：`https://viteplus.dev/` 落地页、Setup prompt | complete | Vite+ 是统一工具链；已有项目使用 `vp migrate` 流程，保留应用/测试/库构建行为；报告变更、验证结果和未解决项 | brief.md「目标」「范围」「验收示例」 | A1、A2、A8 | covered | 用户需求来源与迁移流程总约束 |
| S2：`/guide`、`/guide/local-cli` | complete | 项目级 `vite-plus` 依赖；脚本使用 `vp dev`/`vp build`/`vp preview`/`vp test`/`vp check`；开发者通过包管理器运行 `vp` | brief.md「范围」「验收示例」 | A1、A3、A8 | covered | 项目级 CLI 使用与脚本契约 |
| S3：`/guide/migrate`、`/guide/migrate-rules` | complete | 迁移前 Vite 7+、Vitest 4+；monorepo 从 workspace root 迁移；依赖改为 Vite+ catalog/alias；改写 config/test imports 和脚本；审查迁移报告；保留上游依赖差异 | brief.md「现状与事实」「目录结构」「验收示例」 | A1、A3、A4、A5、A8 | covered | 迁移执行顺序与迁移器行为 |
| S4：`/guide/vitest-v5`、Vitest 上游迁移指南 | complete | Vitest 5.1.2 与 Node 要求；检查动态配置和 v4 兼容项；测试 API/断言迁移；不可用未运行/未知结果；全部测试通过后清理不再需要的兼容项 | brief.md「现状与事实」「目录结构」「验收示例」 | A5、A8 | covered | Vitest 5 兼容性与验收 |
| S5：`/guide/upgrade-project`、`/guide/upgrade` | complete | `vite-plus`、`vite` core alias、`vitest` 和 `@vitest/coverage-v8` 版本必须由同一 Vite+ 版本对齐；使用 `vp toolchain` 核对内置版本；不混用预览版 | brief.md「现状与事实」「目录结构」「验收示例」 | A1、A8 | covered | 版本对齐与升级策略 |
| S6：`/guide/check`、`/guide/lint`、`/guide/fmt`、对应 config 章节 | complete | `vp check` 组合格式/规则/类型检查；Oxlint categories、类型感知、JS plugins 与 Vue 内置插件能力边界；Prettier 选项迁移需显式处理 `printWidth`/`sortPackageJson`/ignorePatterns | brief.md「目录结构」「关键决定」「验收示例」 | A6、A7 | covered | Q1 选择完整迁移；已记录 Oxlint 无法覆盖的 Vue 规则集合 |
| S7：`/guide/dev`、`/guide/build`、`/guide/test` | complete | `vp dev`/`vp build`/`vp preview` 使用 Vite 8/Rolldown 且保留 Vite 配置语义；`vp test` 默认单次运行、watch 用 `vp test watch`；CI/脚本应通过 `vp` 入口 | brief.md「现状与事实」「目录结构」「验收示例」 | A3、A4、A5 | covered | 命令迁移与保留行为 |
| S8：`/guide/monorepo`、`/guide/package-management/package-manager-selection`、`/guide/env` | complete | 根 `vite.config.ts` 保存共享 lint/fmt 与 overrides；`vp -C`/根命令的包选择；pnpm 通过 workspace root 的包管理器声明或 workspace 文件选择；Node 版本选择与兼容声明 | brief.md「现状与事实」「目录结构」 | A1、A6、A9 | covered | 多 workspace 和运行时/包管理器约束 |
| S9：`vite-plus@1.11.1` npm 元数据、本地 `vp migrate` 探测结果 | complete | 最新稳定版 `1.11.1` 内置 Vite core `8.4.4001`、Vitest `5.1.2`；当前 Node 24.22.3 满足 engines；迁移器要求先到 Vitest 4，且包级 ESLint/Prettier 需手动迁移 | brief.md「现状与事实」「目录结构」「验收示例」 | A1、A8、A9 | covered | 目标版本和实际迁移能力的可验证事实 |
| S10：用户澄清回复（Q1: A；Q2: B） | complete | 采用完整 Vite+ 工具链迁移（Oxlint/Oxfmt 替换 ESLint/Prettier）；同时升级 `/examples/main` 应用运行依赖到最新兼容版本 | brief.md「目标」「范围」「关键决定」 | A2、A6、A7 | covered | 用户明确选择，决定本次实现范围和依赖升级边界 |

## 关键决定

- 目标固定为 `vite-plus@1.11.1`，不使用 preview/build bridge；`vite` 和 `vitest` 通过 pnpm workspace catalog/overrides 与 `vite-plus` 内置版本对齐。
- 遵循 Vite+ 要求，先完成 Vite 7+ / Vitest 4+ 前置升级与基线验证，再运行 `vp migrate`；最终验收以 Vite+ 1.11.1 为准。
- Q1 选择 A：`/examples/main` 采用 Vite+ 完整工具链，ESLint/Prettier 替换为 Oxlint/Oxfmt；Stylelint 保留，根 `simple-git-hooks` 不变。已知 Oxlint 1.98 内置 Vue 插件不提供全部 `plugin:vue/vue3-recommended` 规则等价项（例如 `vue/valid-v-for`、`vue/no-mutating-props`、`vue/no-unused-components`、`vue/require-v-for-key` 等），该规则差异在验收/迁移报告中明确记录。
- Q2 选择 B：`/examples/main` 应用运行依赖升级到各自最新兼容版本；因 Pinia 4 与旧 `pinia-plugin-persist` 不兼容，使用 `pinia-plugin-persistedstate@4.7.1` 替换并保持 `qst-theme` 持久化 key 与旧数据格式兼容。
- 根 `package.json` 固定 `pnpm@12.30.1` 并移除 `/examples/main` 的过期 `pnpm@8.3.0`；删除被 workspace 根锁文件取代的 `examples/main/pnpm-lock.yaml`。
- Oxlint 使用 `typeAware: true`、`typeCheck: true`，仅作用于 `/examples/main` 的源码与配置，排除测试文件（保持原有 `eslint src/` 检查边界）；`vue-tsc` 继续作为构建脚本中的 Vue SFC 类型检查。为通过类型感知规则，接受 `useThemeConfigList.ts` 与 `formRules.ts` 中的两处等价最小修正。
- 兼容性修复以保留测试意图、类型安全和现有构建输出为前提；不通过放宽类型或删除测试来换取通过。
- 工作区保持 `current`（当前分支和目录），不创建新 worktree 或分支；保留用户未提交改动和无关文件。

# 非目标

- 不迁移 `packages/qst-ui-system` 的 Rollup 库构建与现有 ESLint/Prettier/发布工具链；不改变其业务源码。
- 不修改业务 UI、主题 token、主题生成算法、测试断言、API 行为或路由/页面功能；仅做升级兼容所需的最小配置/类型修正。
- 不迁移 CI/Docker/远程缓存、不调整根 `simple-git-hooks` 策略、不执行 Git 交付或发布。
- 不引入与本次升级无关的重构、文档重写或新增功能。

# 验收示例

- A1：`vite-plus@1.11.1` 已写入 workspace catalog 与 `/examples/main` 依赖，`vite` 指向 `@voidzero-dev/vite-plus-core@8.4.4001`，`vitest` / `@vitest/coverage-v8` 对齐 `5.1.2`；根 `packageManager` 为 `pnpm@12.30.1`，`/examples/main` 无过期 `packageManager` 与旧嵌套锁文件，根 `pnpm-lock.yaml` 一致。
- A2：`/examples/main` 运行依赖已升级到已确认的最新兼容版本：`vue@3.5.48`、`vue-router@5.7.5`、`pinia@4.1.1`、`@vue/devtools-api@8.2.1`、`pinia-plugin-persistedstate@4.7.1`、`element-plus@2.14.10`、`@vueuse/core@15.1.0`、`@vueuse/head@2.0.0`、`axios@1.22.0`、`lodash-es@4.18.1`、`color2k@2.2.0`、`mitt@3.0.1`、`vanilla-colorful@0.7.2`；`qst-theme` 持久化 key 与旧数据格式兼容。
- A3：迁移流程从 workspace root 执行并完成，`/examples/main/package.json` 脚本使用等价 `vp` 命令；`dev`/`dev:prod`/`dev:local`/`build:example`/`preview`/`test`/`test:coverage`/`test:update`/`test:watch` 语义保留，其中 `test:watch` 明确进入 watch 模式；`build:example` 仍输出 `dist/main`。
- A4：`/examples/main/vite.config.ts` 从 `vite-plus` 导入并使用 `lazyPlugins`，环境变量目录加载、代理、base、Vue/UnoCSS 插件与 Vitest jsdom/setup 配置保持；直接运行 `vp build` 时不会因 `npm_package_name` 缺失输出到 `dist/undefined`。
- A5：`/examples/main` 中符合条件的测试 import 使用 `vite-plus/test`；`vitest` 必要直接依赖和目录/alias 覆盖规则符合 Vite+ 迁移规则；18 个测试全部通过，`test:coverage` 正常生成覆盖率报告。
- A6：ESLint/Prettier 已由 Vite+ 的 Oxlint/Oxfmt 替代：根 `vite.config.ts` 配置了 TypeScript/Vue 插件、`vite-plus/prefer-vite-plus-imports`、`typeAware`/`typeCheck`、等效规则与忽略模式；`/examples/main` 不再依赖或引用旧 ESLint/Prettier/lint-staged 配置；`vp fmt --check src` 与 `vp check` 通过；7 个新规则/格式差异已做等价最小修正。
- A7：`vue-tsc` 类型检查、`vp build` 构建、`pnpm --filter main test:coverage` 与根 `pnpm build` 全部通过；Vue Router 5、Pinia 4、Element Plus 2.14 升级后测试与构建无回归；直接依赖无不可接受的 peer 冲突。
- A8：迁移报告的 BLOCK/REVIEW 项逐项处理或明确记录；`vp toolchain` 显示 Vite+ 1.11.1 对应的内置版本；无未解释的迁移失败或未运行检查。
- A9：仅修改 `/examples/main` 及必要的根 workspace 配置/锁文件，`packages/qst-ui-system` 无改动；不执行未授权提交、推送、PR 或发布。
