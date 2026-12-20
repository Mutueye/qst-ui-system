/** 主题 CSS 变量分类 */
export enum ThemeCategory {
  /** 主题色 */
  Color = 'color',
  /** 文字色 */
  TextColor = 'text-color',
  /** 背景色 */
  BgColor = 'bg-color',
  /** 边框色 */
  BorderColor = 'border-color',
  /** 填充色 */
  FillColor = 'fill-color',
  /** 自定义附加色 */
  ExtraColor = 'extra-color',
  /** 圆角 */
  BorderRadius = 'border-radius',
  // 暂不启用 box-shadow 配置: BoxShadow = 'box-shadow',
  /** 间距 */
  Spacing = 'spacing',
  /** 字号 */
  FontSize = 'font-size',
  /** 组件大小 */
  ComponentSize = 'component-size',
}

/** 日间/夜间模式 */
export enum DayNightModeEnum {
  /** 日间模式 */
  light = 'light',
  /** 夜间模式 */
  dark = 'dark',
}

/** 主色混合模式：light/dark 表示向对应方向的基色混合 */
export enum MixModeEnum {
  /** 向浅色混合 */
  light = 'light',
  /** 向深色混合 */
  dark = 'dark',
}

/** 各主题分类对应的 element-plus CSS 变量后缀 */
export const cssVarCodex = {
  [ThemeCategory.Color]: ['primary', 'secondary', 'success', 'warning', 'danger', 'info'] as const,
  [ThemeCategory.TextColor]: ['primary', 'regular', 'secondary', 'placeholder', 'disabled'] as const,
  [ThemeCategory.BgColor]: ['DEFAULT', 'page', 'secondary'] as const,
  [ThemeCategory.BorderColor]: ['exlighter', 'lighter', 'light', 'DEFAULT', 'dark', 'darker', 'exdarker'] as const,
  [ThemeCategory.FillColor]: [
    'blank',
    'reverse',
    'exlighter',
    'lighter',
    'light',
    'DEFAULT',
    'dark',
    'darker',
    'exdarker',
  ] as const,
  // 非 element-plus 变量，根据项目实际情况自定义添加额外颜色
  [ThemeCategory.ExtraColor]: [] as string[],
  // border radius 在 element-plus 定义的变量之外，新增了 large 和 huge 值
  [ThemeCategory.BorderRadius]: ['small', 'base', 'large', 'huge', 'round', 'circle'] as const,
  // spacing 不是 element-plus 原有变量，例如 --el-spacing-sm
  [ThemeCategory.Spacing]: ['xxxs', 'xxs', 'xs', 'sm', 'md', 'DEFAULT', 'lg', 'xl', 'xxl', 'xxxl'] as const,
  // 在 element-plus 原有变量之外，新增 xxl 和 xxxl 两个字号
  [ThemeCategory.FontSize]: ['extra-small', 'small', 'base', 'medium', 'large', 'extra-large', 'xxl', 'xxxl'] as const,
  [ThemeCategory.ComponentSize]: ['mini', 'small', 'DEFAULT', 'large'] as const,
};

/** 自定义附加色 token 映射 */
export type ExtraColorConfig = Record<string, string>;

/** 单个主题分类的 token 配置；ExtraColor 允许任意字符串 key */
export type ThemeTokenConfig<K extends ThemeCategory> = K extends ThemeCategory.ExtraColor
  ? ExtraColorConfig
  : Partial<Record<(typeof cssVarCodex)[K][number], string>>;

/** 兼容既有调用的主题 token 映射；内置 token 允许缺省 */
export type ThemeConfig = { [K in ThemeCategory]: ThemeTokenConfig<K> };

/** 单个主题分类的完整 token 配置；用于 `defineTheme` 和默认主题 */
export type ResolvedThemeTokenConfig<K extends ThemeCategory> = K extends ThemeCategory.ExtraColor
  ? ExtraColorConfig
  : Record<(typeof cssVarCodex)[K][number], string>;

/** `defineTheme` 返回的完整主题 token 配置 */
export type ResolvedThemeConfig = { [K in ThemeCategory]: ResolvedThemeTokenConfig<K> };

/** 主题输入配置：可只提供部分分类和部分 token */
export type ThemeConfigInput = Partial<{ [K in ThemeCategory]: ThemeTokenConfig<K> }>;

/** `defineTheme` 的输入选项 */
export interface DefineThemeOptions {
  /** 主题名称，用于 class 名与持久化；不能包含空白字符或与保留类名冲突 */
  name: string;
  /** light/dark 共用 token，覆盖默认值并作用于两种模式 */
  base?: ThemeConfigInput;
  /** light 模式差异 token */
  light?: ThemeConfigInput;
  /** dark 模式差异 token */
  dark?: ThemeConfigInput;
}

/** 主题数据结构；手工构造主题时仍允许部分 token 缺省 */
export interface UITheme {
  /** 主题名称，用于 class 名与持久化 */
  name: string;
  /** light/dark 两套 token 配置 */
  config: {
    [T in DayNightModeEnum]: ThemeConfig;
  };
}

/** `defineTheme` 等完整主题构造器返回的主题；token 已补全 */
export interface ResolvedUITheme extends UITheme {
  config: {
    [T in DayNightModeEnum]: ResolvedThemeConfig;
  };
}

/** 当前已实现的组件库 */
export type SupportedUILib = 'element-plus';

/**
 * 组件库联合类型。
 *
 * 当前仅 `element-plus` 会输出组件覆盖样式；其余值仅作兼容保留，传入时会产生运行时警告。
 */
export type UILib = SupportedUILib | 'element-ui' | 'ant-design-vue' | 'ant-design' | 'vant';

/** 主题样式注入模式；runtime 为兼容默认值，static 由宿主构建期提供静态 CSS */
export type ThemeStyleMode = 'runtime' | 'static';

/** 拆分后的主题 CSS 产物 */
export interface ThemeCssParts {
  /** normalize 与组件库覆盖样式（未分层） */
  base: string;
  /** 各主题 light/dark 变量块与基础规则 */
  variables: string;
  /** 按 cssLayer 包装后的完整主题 CSS；normalize 位于最低优先级独立层 */
  css: string;
}

/** 主题 class 操作所需的最小元素结构；`HTMLElement` 可直接赋值 */
export interface ThemeTargetElement {
  classList: {
    contains(token: string): boolean;
    add(...tokens: string[]): void;
    remove(...tokens: string[]): void;
  };
}

/** 主题名称持久化所需的最小存储结构；`Storage` 可直接赋值 */
export interface ThemeStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

/** 主题选项 */
export interface ThemeOption {
  /** 主题 CSS 变量命名空间，默认 `--el`，需以 `--` 开头 */
  namespace?: string;
  /** 主题列表 */
  themeList?: UITheme[];
  /** 主题样式设置完成后的回调函数 */
  onStylesSet?: () => void;
  /** 是否包含 CSS reset/normalize 样式，默认 true */
  cssReset?: boolean;
  /** 需要适配的组件库；当前仅 `element-plus` 生效 */
  uiLibs?: UILib | UILib[];
  /** 初始主题名称；有效持久化名称优先于该字段 */
  initialThemeName?: string;
  /** 当前主题名称，由主题切换函数同步更新 */
  currentThemeName?: string;
  /** @deprecated 请使用 initialThemeName；仅为兼容旧调用保留 */
  initialThemeIndex?: number;
  /** @deprecated 请使用 currentThemeName；仅为兼容旧调用保留 */
  currentThemeIndex?: number;
  /** 注入 `<head>` 内的样式 id，默认 `qst_theme_styles` */
  styleTagId?: string;
  /** 开启自动重置样式注入功能：启用后监听新增的 `<style>`/`<link rel="stylesheet">`，自动把主题样式重置到 `<head>` 末尾；显式值优先，未传入时仅 `styleMode: 'runtime'` 且 `cssLayer: false` 默认开启，其余情况默认关闭 */
  autoResetStyleInjection?: boolean;
  /** 添加主题样式 class 的目标元素，不传则默认添加主题类名到 html 标签上 */
  targetEl?: ThemeTargetElement | ThemeTargetElement[] | null;
  /** 主题样式输出的 CSS layer 名称，默认 `qst-ui-system`；normalize 独立使用 `qst-ui-normalize`；设为 false 关闭分层 */
  cssLayer?: string | false;
  /** 主题样式注入模式，默认 runtime；static 时初始化不注入全量样式，动态更新只注入主题变量 */
  styleMode?: ThemeStyleMode;
  /** 运行时 `<style>` 注入使用的 CSP nonce */
  styleNonce?: string;
  /** 是否将当前主题名称持久化到存储，默认 true */
  persistTheme?: boolean;
  /** 主题名称持久化使用的存储 key，默认 `qst-ui-system:theme` */
  themeStorageKey?: string;
  /** 自定义主题名称持久化存储，默认 `window.localStorage` */
  themeStorage?: ThemeStorage;
}
