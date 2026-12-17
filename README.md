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

### 2. Element Plus CSS Layer

0.4.0 默认将主题样式输出到 `qst-ui-system` 层，并在样式顶部声明层顺序：

```css
@layer element-plus, qst-ui-system;
@layer qst-ui-system {
  /* normalize + Element Plus 覆盖 + 主题变量 */
}
```

使用 layer 时，请把 Element Plus CSS 放入前置的 `element-plus` 层。Vite 项目可新建 CSS 入口：

```css
/* src/styles/vendor.css */
@layer element-plus, qst-ui-system;

@import 'element-plus/dist/index.css' layer(element-plus);
@import 'element-plus/theme-chalk/dark/css-vars.css' layer(element-plus);
```

```ts
// main.ts
import '@/styles/vendor.css';
```

这样主题层始终晚于 Element Plus 层，懒加载 CSS 以 `<link>` 插入时也不需要依赖 DOM 顺序。

如果项目暂时不能调整 Element Plus 的导入层级，可关闭分层：

```ts
initQstTheme({ cssLayer: false });
```

此时 `autoResetStyleInjection` 默认开启，并同时监听新增的 `<style>` 与 `<link rel="stylesheet">`，将主题样式移动到 `<head>` 末尾作为兼容兜底。

### 3. 主题切换与持久化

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
3. 兼容字段 `initialThemeIndex`；
4. 主题列表第一项。

读取当前主题名称可使用 `currentThemeOption.currentThemeName`。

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

## ThemeOption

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
  /** 需要适配的组件库，默认 element-plus */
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
  /** 自动移动主题样式到 <head> 末尾；启用时监听新增 <style> 和 <link rel="stylesheet">。默认在启用 cssLayer 时为 false，cssLayer: false 时为 true */
  autoResetStyleInjection?: boolean;
  /** 添加主题 class 的目标元素；默认 <html> */
  targetEl?: HTMLElement | HTMLElement[] | null;
  /** 主题 CSS 输出层名称，默认 qst-ui-system；false 关闭分层 */
  cssLayer?: string | false;
  /** 是否持久化当前主题名称，默认 true */
  persistTheme?: boolean;
  /** 主题名称持久化 key，默认 qst-ui-system:theme */
  themeStorageKey?: string;
  /** 自定义存储对象，默认 window.localStorage */
  themeStorage?: Storage;
}
```

## UnoCSS 子路径

`generateUnocssTheme` 以及相关构建期类型位于 `./unocss` 子路径，不再从包根导出，避免运行时 DOM 入口混入构建期配置代码：

```ts
// uno.config.ts
import { defineConfig, presetUno } from 'unocss';
import { generateUnocssTheme } from '@itshixun/qst-ui-system/unocss';

export default defineConfig({
  presets: [presetUno()],
  theme: generateUnocssTheme('--el'),
});
```

`namespace` 参数默认为 `--el`。如需额外颜色原子类，可传入 extra-color 键映射：

```ts
theme: generateUnocssTheme('--el', { brand: '' }),
// 生成 bg-extra-brand、text-extra-brand、border-extra-brand
```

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
| `extra-color`    | `--el-extra-color-brand`                           | `bg-extra-brand`、`text-extra-brand`、`border-extra-brand`                                                     | 通过 `generateUnocssTheme('--el', { brand: '' })` 注册 key                                  |

## 发布产物

包入口：

- `@itshixun/qst-ui-system`：运行时、`defineTheme`、主题切换与持久化 API；
- `@itshixun/qst-ui-system/unocss`：构建期 `generateUnocssTheme` 等 UnoCSS API。

构建产物包含：

- CJS/ESM 未压缩产物：`index.common.js`、`index.es.mjs`、`unocss.common.js`、`unocss.es.mjs`；
- CJS/ESM 压缩产物：`*.common.min.js`、`*.es.min.mjs`；
- 对应的 `.map` sourcemap 与 `.d.ts` 类型声明。

版本变更见 [CHANGELOG.md](./CHANGELOG.md)。
