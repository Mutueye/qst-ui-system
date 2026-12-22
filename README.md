# @itshixun/qst-ui-system

QST 前端 UI 基础库：

1. 对接设计端定制的颜色、间距、圆角、字号、组件尺寸等主题规范；
2. 将主题规范关联到 Element Plus 的 CSS 变量与组件样式；
3. 将主题规范关联到 UnoCSS 等 CSS 框架；
4. 提供 normalize/reset 与全局基础样式。

## 安装

```bash
pnpm add @itshixun/qst-ui-system
```

## 主要功能

- [x] 基于 Element Plus CSS 变量生成主题配置
- [x] 全局初始化样式 normalize/reset
- [x] Element Plus 样式变量适配与覆盖
- [x] UnoCSS 主题配置与原子类适配
- [ ] Element UI、Ant Design、Vant 适配
- [ ] Tailwind 适配

## 快速开始

### 1. 初始化主题

```ts
import { defineTheme, initQstTheme } from '@itshixun/qst-ui-system';

const customTheme = defineTheme({
  name: 'custom',
  base: {
    'border-radius': { base: '6px' },
    spacing: { md: '20px' },
  },
  light: {
    color: { primary: '#217aff' },
  },
  dark: {
    color: { primary: '#60a5fa' },
  },
});

initQstTheme({
  themeList: [customTheme],
  initialThemeName: 'custom',
  targetEl: document.documentElement,
});
```

不传 `themeList` 时使用内置 `defaultThemeList`（athena、uplus、purple）。不传 `targetEl` 时主题 class 默认挂载到 `<html>`。

`themeList` 会在初始化和动态注入时克隆到库内部；`updateThemeColor` 只更新内部当前主题，不修改调用方传入对象或 `defaultThemeList`。

### 2. CSS Layer 与 Element Plus

0.4.2 起，normalize/reset 样式输出到最低优先级的 `qst-ui-normalize` 层，Element Plus 覆盖与主题变量输出到 `qst-ui-system` 层，并在样式顶部声明层顺序：

```css
@layer qst-ui-normalize, element-plus, qst-ui-system;
@layer qst-ui-normalize {
  /* normalize */
}
@layer qst-ui-system {
  /* Element Plus 覆盖 + 主题变量 */
}
```

`qst-ui-normalize` 层包含完整 normalize 规则，包括 `body div`、`span`、`object` 等通用元素重置；这些规则不会再进入 `qst-ui-system` 层覆盖组件库样式。

0.4.3 起，`qst-ui-system` 层中的 Element Plus 覆盖只保留主题变量与有意设计的尺寸、布局调整：按钮的禁用、hover、active、focus 以及 link、text、plain 等状态颜色由 Element Plus 原生规则处理，不再被覆盖层直接声明；按钮尺寸规则保留链接按钮的 `height: auto` 与圆形按钮的原生内边距，表单 `label-position="top"` 的标签保持 Element Plus 的自动高度与行高。按上述层顺序接入的宿主无需额外迁移。

使用 layer 时，请把 Element Plus CSS 放入 `element-plus` 层，并在宿主最早的 `@layer` 顺序声明中把 `qst-ui-normalize` 放在最前。Vite 项目可新建 CSS 入口：

```css
/* src/styles/vendor.css */
@layer qst-ui-normalize, element-plus, qst-ui-system;

@import 'element-plus/dist/index.css' layer(element-plus);
@import 'element-plus/theme-chalk/dark/css-vars.css' layer(element-plus);
```

```ts
// main.ts
import '@/styles/vendor.css';
```

这样 normalize 层始终早于 Element Plus 与主题层，主题层始终晚于 Element Plus 层，懒加载 CSS 以 `<link>` 插入时也不需要依赖 DOM 顺序。宿主未分层样式天然覆盖所有分层样式；宿主自己的 layer 只要声明在 `qst-ui-normalize` 之后，也可以覆盖 normalize，例如：

```css
@layer qst-ui-normalize, element-plus, qst-ui-system, app-base, app-components;
```

注意：CSS layer 顺序由首次出现的声明决定。若宿主先声明了 `element-plus` / `qst-ui-system` 等层、之后再引入本包，`qst-ui-normalize` 会被追加到层顺序末尾，优先级反而高于其他层。升级到 0.4.2 时请同步在最早的层顺序声明中前置 `qst-ui-normalize`。

如果项目暂时不能调整 Element Plus 的导入层级，可关闭分层：

```ts
initQstTheme({ cssLayer: false });
```

此时 `autoResetStyleInjection` 默认开启，并同时监听新增的 `<style>` 与 `<link rel="stylesheet">`，将主题样式移动到 `<head>` 末尾作为兼容兜底；`cssLayer: false` 下 normalize 与主题样式均保持未分层。显式传入 `autoResetStyleInjection` 时始终以显式值为先；`styleMode: 'static'` 下该选项默认关闭。

### 3. 构建期静态 CSS

主题默认仍走运行时注入（`styleMode: 'runtime'`）；需要首屏不依赖 JS 写入 `<style>` 或需要严格 CSP 时，可在宿主构建期生成静态 CSS，并显式启用 `styleMode: 'static'`。

Vite 接入示例：

```ts
// src/theme.ts
import { defineTheme, defaultThemeList } from '@itshixun/qst-ui-system/generator';

export const hostThemeList = [
  ...defaultThemeList,
  defineTheme({
    name: 'brand',
    light: { color: { primary: '#217aff' } },
    dark: { color: { primary: '#60a5fa' } },
  }),
];
```

```ts
// vite.config.ts
import { defineConfig } from 'vite';
import { qstUiThemeCss } from '@itshixun/qst-ui-system/vite';
import { hostThemeList } from './src/theme';

export default defineConfig({
  plugins: [qstUiThemeCss({ themeList: hostThemeList })],
});
```

```ts
// main.ts
import '@/styles/vendor.css';
import 'virtual:qst-theme.css';
import { initQstTheme } from '@itshixun/qst-ui-system';
import { hostThemeList } from './theme';

initQstTheme({
  themeList: hostThemeList,
  styleMode: 'static',
  targetEl: document.documentElement,
});
```

- `styleMode: 'static'` 时，`initQstTheme` 不创建初始全量 `<style>`，仍负责主题 class、初始主题、持久化和主题名称校验。
- 需要自行落盘或拆分产物时，可从 `./generator` 导入 `generateThemeCss({ themeList })` 获取 `{ base, variables, css }`：`base` 为未分层的 normalize/覆盖样式，`variables` 为主题变量块，`css` 为完整 layer 包装结果（normalize 位于最低优先级 `qst-ui-normalize` 层，Element Plus 覆盖与主题变量位于 `qst-ui-system` 或自定义 `cssLayer` 层）。
- 主题类名会同时添加 `qst-theme` 与具体主题名；覆盖样式同时匹配 `.qst-theme` 和主题名，运行时新增主题名无需重生成覆盖样式。
- 运行时编辑/新增主题时，`injectThemeStyle` 与 `updateThemeColor` 只注入主题变量覆盖，不重复注入 normalize 与 Element Plus 覆盖样式。
- 首屏前可在 HTML/SSR 中预置 `<html class="brand qst-theme">`；初始主题解析会识别目标元素上已有的有效主题类名。持久化主题与 SSR class 不一致时，仍需宿主在首屏前处理。
- 严格 CSP 下如需保留运行时动态样式，可传 `styleNonce`；库只把 nonce 写入自己创建的 `<style>`，不生成 nonce。

也可以使用 CLI 生成独立 CSS 文件：

```bash
qst-ui-theme --config ./theme.json --out ./src/styles/qst-theme.css
```

`--config` 支持 JSON、JS、MJS、CJS，内容可以是 `ThemeOption`、主题数组或单个主题；未传 `--config` 时使用 `defaultThemeList`。支持 `--namespace`、`--css-layer`、`--no-css-reset`、`--ui-libs` 等选项。

### 4. 主题切换与持久化

```ts
import {
  DayNightModeEnum,
  setThemeClassByName,
  setThemeClassByIndex,
  toggleDayNightMode,
} from '@itshixun/qst-ui-system';

// 推荐：按名称切换，并自动持久化主题名称
setThemeClassByName('uplus');

// 日/夜模式切换
toggleDayNightMode(DayNightModeEnum.dark);

// 兼容旧 API，但内部仍按名称切换和持久化
setThemeClassByIndex(1);
```

持久化默认开启，保存的是主题名称而不是索引。主题列表重新排序后，刷新页面仍会恢复同一名称的主题。初始主题选择优先级：

1. 有效的持久化主题名称；
2. `initialThemeName`；
3. 目标元素上已有的有效主题类名（用于 SSR/HTML 首屏预置）；
4. 兼容字段 `initialThemeIndex`；
5. 主题列表第一项。

读取当前主题名称可使用 `currentThemeOption.currentThemeName`。

重复调用 `initQstTheme` 更换或清空 `themeList` 时，库会清理之前管理的旧主题 class，保留 `qst-theme` 和宿主自定义 class；首次初始化仍支持 HTML/SSR 预置的有效主题 class。

### 局部 light/dark 模式

在已有主题作用域的子树中，可通过 `--el-dark` / `--el-light` 覆盖局部模式，无需切换全局主题：

```html
<html class="qst-theme athena">
  <body>
    <section class="--el-dark">...</section>
    <section class="--el-light">...</section>
  </body>
</html>
```

也支持在局部根元素同时指定主题与模式，例如 `class="athena dark"` 或 `class="athena --el-dark"`。局部模式会同时重声明主题原始 token 与 Element Plus 派生变量，确保 pagination 等使用这些变量的组件禁用色、边框色与当前局部模式一致；同时会在局部作用域重新声明默认文字颜色为当前模式的 `--el-text-color-primary`，未显式设置颜色的元素和后代也会跟随局部 light/dark 切换。默认字色规则使用低优先级选择器，不会覆盖显式文字颜色类、内联样式或自定义颜色 class。自定义 `namespace` 时类名按 `${namespace}-dark` / `${namespace}-light` 生成，例如 `namespace: '--foo'` 对应 `--foo-dark` / `--foo-light`。

## defineTheme

`defineTheme({ name, base, light, dark })` 会与 athena 的默认 light/dark token 合并，并输出完整的 10 类 token。`base` 同时作用于 light 和 dark，`light`/`dark` 覆盖对应模式。

```ts
import { defineTheme } from '@itshixun/qst-ui-system';

export const themeList = [
  defineTheme({
    name: 'brand',
    base: {
      spacing: { md: '20px' },
      'component-size': { DEFAULT: '36px', large: '44px' },
    },
    light: {
      color: { primary: '#217aff' },
      'bg-color': { page: '#f7f8fd' },
    },
    dark: {
      color: { primary: '#60a5fa' },
      'bg-color': { page: '#121b27' },
    },
  }),
];
```

`base` 适合放 spacing、font-size、component-size、border-radius 等 light/dark 共用的 token，避免重复。

## 主题数据与输入校验

主题配置在 `defineTheme`、`initQstTheme`、`injectThemeStyle` 和 CSS 生成入口进行边界校验：

- 主题名不能为空，不能包含空白或控制字符，也不能使用保留名 `qst-theme`、`dark`；Unicode 主题名可用，生成 CSS 选择器时会自动转义。
- `namespace` 需以 `--` 开头，后续只包含字母、数字、`_`、`-`；`cssLayer` 需为合法 layer 名称（支持点分层级）或 `false`。
- token key 只能包含字母、数字、`_`、`-`，且不能是 `__proto__`、`prototype`、`constructor`；token value 不能为空，不能包含 `;`、`{}`、`<>` 或控制字符。
- 颜色解析使用 `color2k`。遇到 `var()`、`currentColor`、OKLCH 等无法解析的合法 CSS 值时，保留原始 CSS 变量，跳过 `-rgb` 和自动色阶，不抛异常。

## ThemeOption

`UILib` 当前仅实现 `element-plus`；其他联合类型值仅为兼容保留，传入时会发出 warning 并忽略对应组件库样式。

`targetEl` 接受最小结构 `ThemeTargetElement`（`HTMLElement` 可直接赋值）；`themeStorage` 接受最小结构 `ThemeStorage`（`Storage` 可直接赋值）。

```ts
export interface ThemeOption {
  /** 主题 CSS 变量命名空间，默认 --el */
  namespace?: string;
  /** 主题列表，默认 defaultThemeList */
  themeList?: UITheme[];
  /** 主题样式注入完成后的回调 */
  onStylesSet?: () => void;
  /** 是否包含 normalize/reset 样式，默认 true */
  cssReset?: boolean;
  /** 需要适配的组件库；当前仅 element-plus 生效 */
  uiLibs?: UILib | UILib[];
  /** 初始主题名称；有效持久化名称优先于该字段 */
  initialThemeName?: string;
  /** 当前主题名称，由切换函数同步更新 */
  currentThemeName?: string;
  /** @deprecated 使用 initialThemeName */
  initialThemeIndex?: number;
  /** @deprecated 使用 currentThemeName */
  currentThemeIndex?: number;
  /** 注入 <head> 的主题 style 元素 id，默认 qst_theme_styles */
  styleTagId?: string;
  /** 自动移动主题样式到 <head> 末尾；启用时监听新增 <style> 和 <link rel="stylesheet">。显式值优先；未传入时仅 styleMode: 'runtime' 且 cssLayer: false 默认开启，其余情况默认关闭 */
  autoResetStyleInjection?: boolean;
  /** 添加主题 class 的目标元素；默认 <html>，HTMLElement 可直接传入 */
  targetEl?: ThemeTargetElement | ThemeTargetElement[] | null;
  /** 主题 CSS 输出层名称，默认 qst-ui-system；normalize 独立使用 qst-ui-normalize；false 关闭分层 */
  cssLayer?: string | false;
  /** 主题样式注入模式，默认 runtime；static 由宿主构建期提供静态 CSS，动态更新只注入变量覆盖 */
  styleMode?: 'runtime' | 'static';
  /** 运行时 <style> 注入使用的 CSP nonce；不传则不设置 */
  styleNonce?: string;
  /** 是否持久化当前主题名称，默认 true */
  persistTheme?: boolean;
  /** 主题名称持久化 key，默认 qst-ui-system:theme */
  themeStorageKey?: string;
  /** 自定义存储对象，默认 window.localStorage；Storage 可直接传入 */
  themeStorage?: ThemeStorage;
}
```

## UnoCSS 子路径

`qstUiPreset`、`generateUnocssTheme` 以及相关构建期类型位于 `./unocss` 子路径，不再从包根导出，避免运行时 DOM 入口混入构建期配置代码。

### 强制接入约定

使用 `@itshixun/qst-ui-system` + UnoCSS 时，必须将 `qstUiPreset()` 作为唯一 Wind 基础 preset：

- `qstUiPreset()` 基于 UnoCSS `presetWind3` 实现，已内置 `presetWind3` 的 rules、shortcuts、variants、preflights、extractor 等能力；
- 不要再单独注册 `presetWind3()` 或 `presetWind4()`；
- 可继续搭配 `presetAttributify()`、`presetIcons()` 等非 Wind 基础 preset；
- `qstUiPreset()` 会自动合并 QST 主题（`colors`、`spacing`、`fontSize`、`borderRadius`、`extra-color` 等）并输出静态主题 CSS preflight；
- 使用 Wind3 基础 preset 时，自定义断点配置键为 `breakpoints`（复数）。

`0.4.x` 迁移到 `0.5.0`：

```diff
- presets: [presetWind4(), qstUiPreset({ themeList: hostThemeList })],
+ presets: [qstUiPreset({ themeList: hostThemeList })],
```

同时将 `theme.breakpoint` 改为 `theme.breakpoints`。

推荐在 `ThemeConfig` 的 `ThemeCategory.ExtraColor`（`extra-color`）中声明自定义附加色，并将同一份 `themeList` 传给 `qstUiPreset`。`qstUiPreset` 会自动收集所有主题 light/dark 配置中的 key：

```ts
// theme.ts
import { defineTheme } from '@itshixun/qst-ui-system/generator';

export const hostThemeList = [
  defineTheme({
    name: 'custom',
    base: {
      'extra-color': {
        brand: '#2563eb',
      },
    },
  }),
];
```

```ts
// uno.config.ts
import { defineConfig, presetAttributify, presetIcons } from 'unocss';
import { qstUiPreset } from '@itshixun/qst-ui-system/unocss';
import { hostThemeList } from './theme';

export default defineConfig({
  presets: [qstUiPreset({ themeList: hostThemeList }), presetAttributify(), presetIcons()],
  theme: {
    breakpoints: {
      md: '768px',
      lg: '1024px',
    },
  },
});
// 自动生成 bg-extra-brand、text-extra-brand、border-extra-brand
```

`namespace` 默认为 `--el`，未传 `themeList` 时使用 `defaultThemeList`。仅在构建期 `themeList` 未声明的运行时动态颜色，才需要通过 `extraColorConfig` 补充 key：

```ts
qstUiPreset({
  namespace: '--el',
  themeList: hostThemeList,
  extraColorConfig: { runtimeBrand: '' },
});
```

`qstUiPreset` 同时兼容 QST 既有 options（`cssReset`、`uiLibs`、`cssLayer`）和 `presetWind3` options（如 `important`、`preflight`、`dark`、`prefix`、`variablePrefix`）。

`generateUnocssTheme()` 保留为底层/兼容 API，返回类型仍显式包含 `colors.primary`、`secondary`、`success`、`warning`、`danger`、`info` 六个主色尺度以及 `colors.extra`，并提供 `presetWind4` 兼容的 `radius`、`text`、`leading` 与 `spacing` 字段；新接入统一使用 `qstUiPreset()`。若遗留项目仍直接用 `generateUnocssTheme()` 搭配 `presetWind4`，断点键为 `breakpoint`（单数）。

## Token 与原子类对照表

以下类名由 `generateUnocssTheme()` 生成，token 值来自当前主题的 CSS 变量。

| Token 类别       | CSS 变量示例                                       | UnoCSS 原子类示例                                                                                              | 说明                                                                                        |
| ---------------- | -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `color`          | `--el-color-primary`                               | `bg-primary`、`text-primary`、`border-primary`                                                                 | 主色、成功色、警告色、危险色、信息色；色阶示例：`bg-primary-light-5`、`text-primary-dark-9` |
| `text-color`     | `--el-text-color-regular`                          | `color-text-regular`、`text-text-regular`、`bg-text-regular`、`border-text-regular`                            | `primary`、`regular`、`secondary`、`placeholder`、`disabled`                                |
| `bg-color`       | `--el-bg-color-page`                               | `bg-bg-page`、`bg-bg-secondary`、`bg-bg`                                                                       | `DEFAULT` 使用 `bg-bg`                                                                      |
| `border-color`   | `--el-border-color-light`                          | `border-border-light`、`border-border`、`border-border-dark`                                                   | `DEFAULT` 使用 `border-border`                                                              |
| `fill-color`     | `--el-fill-color-light`                            | `bg-fill-light`、`text-fill-light`、`border-fill-light`、`fill-fill-light`                                     | `DEFAULT` 使用 `bg-fill`                                                                    |
| `border-radius`  | `--el-border-radius-base`                          | `rounded-base`、`rounded-small`、`rounded-large`、`rounded-huge`、`rounded-round`、`rounded-circle`            | 对应 `border-radius` token                                                                  |
| `spacing`        | `--el-spacing`、`--el-spacing-md`                  | `p-spacing`、`m-spacing-md`、`mt-spacing-sm`、`gap-spacing-sm`、`w-spacing-md`                                 | 负值使用 `m-spacing-md-negative`、`mt-spacing-sm-negative`                                  |
| `font-size`      | `--el-font-size-base`、`--el-font-size-large`      | `text-size-base`、`text-size-large`、`text-size-extra-small`                                                   | 也提供 `text-base`、`text-large` 等简写                                                     |
| `component-size` | `--el-component-size`、`--el-component-size-large` | `w-component-size`、`h-component-size`、`w-component-size-large`、`p-component-size`、`leading-component-size` | `DEFAULT` 使用 `component-size`                                                             |
| `extra-color`    | `--el-extra-color-brand`                           | `bg-extra-brand`、`text-extra-brand`、`border-extra-brand`                                                     | 从 `ThemeConfig` 的 `extra-color` key 自动注册；运行时动态 key 可用 `extraColorConfig` 补充 |

> `qstUiPreset()` 基于 `presetWind3`，额外支持 `right-spacing-xxxs`、`-right-spacing-xxxs`、`inset-spacing-md`、`translate-x-spacing-sm`、`basis-spacing-sm` 等命名 spacing 类；负值也可使用 `...-negative` 形式。

## 发布产物

包入口：

- `@itshixun/qst-ui-system`：运行时、`defineTheme`、主题切换与持久化 API；
- `@itshixun/qst-ui-system/unocss`：构建期 `generateUnocssTheme`、`qstUiPreset` 等 UnoCSS API；
- `@itshixun/qst-ui-system/generator`：Node-safe 的静态 CSS 生成 API（`generateThemeCss`、`generateThemeStyles`、`generateThemeVariableStyles` 等）；
- `@itshixun/qst-ui-system/vite`：`qstUiThemeCss` Vite 虚拟 CSS 插件；
- `qst-ui-theme`：消费静态生成器的 CLI。

构建产物包含：

- CJS/ESM 未压缩产物：`index.common.js`、`index.es.mjs`、`unocss.common.js`、`unocss.es.mjs`、`generator.common.js`、`generator.es.mjs`、`vite.common.js`、`vite.es.mjs`；
- CJS/ESM 压缩产物：`*.common.min.js`、`*.es.min.mjs`；
- 对应的 `.map` sourcemap 与 `.d.ts` 类型声明。

版本变更见 [CHANGELOG.md](./CHANGELOG.md)。
