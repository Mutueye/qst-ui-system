// theme css variable categories
export enum ThemeCategory {
  // 主题色
  Color = 'color',
  // 文字色
  TextColor = 'text-color',
  // 背景色
  BgColor = 'bg-color',
  // 边框色
  BorderColor = 'border-color',
  // 填充色
  FillColor = 'fill-color',
  // 自定义附加色
  ExtraColor = 'extra-color',
  // 圆角
  BorderRadius = 'border-radius',
  // 暂不启用box-shadow配置: BoxShadow = 'box-shadow',
  // 间距
  Spacing = 'spacing',
  // 字号
  FontSize = 'font-size',
  // 组件大小
  ComponentSize = 'component-size',
}

// 日间/夜间模式枚举
export enum DayNightModeEnum {
  light = 'light',
  dark = 'dark',
}

// 混合模式枚举，用于根据5种主色生成各主色的10个级别的亮色/暗色
export enum MixModeEnum {
  light = 'light',
  dark = 'dark',
}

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
  // 非element-plus变量，根据项目实际情况自定义添加额外颜色
  [ThemeCategory.ExtraColor]: [] as string[],
  // border radius 在 element-plus 定义的变量之外，新增了'large'和'huge'值
  [ThemeCategory.BorderRadius]: ['small', 'base', 'large', 'huge', 'round', 'circle'] as const,
  // [ThemeCategory.BoxShadow]: ['DEFAULT', 'light', 'lighter', 'dark'],
  // spacing不是element-plus原有变量，例--el-spacing-sm
  [ThemeCategory.Spacing]: ['xxxs', 'xxs', 'xs', 'sm', 'md', 'DEFAULT', 'lg', 'xl', 'xxl', 'xxxl'] as const,
  // 在element-plus原有变量之外，新增xxl和xxxl两个字号
  [ThemeCategory.FontSize]: ['extra-small', 'small', 'base', 'medium', 'large', 'extra-large', 'xxl', 'xxxl'] as const,
  [ThemeCategory.ComponentSize]: ['mini', 'small', 'DEFAULT', 'large'] as const,
};

/** 自定义附加色 token 映射 */
export type ExtraColorConfig = Record<string, string>;

export type ThemeTokenConfig<K extends ThemeCategory> = K extends ThemeCategory.ExtraColor
  ? ExtraColorConfig
  : Partial<Record<(typeof cssVarCodex)[K][number], string>>;

export type ThemeConfig = { [K in ThemeCategory]: ThemeTokenConfig<K> };

export type ThemeConfigInput = Partial<{ [K in ThemeCategory]: ThemeTokenConfig<K> }>;

export interface DefineThemeOptions {
  /** 主题名称，用于 class 名与持久化 */
  name: string;
  /** light/dark 共用 token，覆盖默认值并作用于两种模式 */
  base?: ThemeConfigInput;
  /** light 模式差异 token */
  light?: ThemeConfigInput;
  /** dark 模式差异 token */
  dark?: ThemeConfigInput;
}

export interface UITheme {
  name: string;
  config: {
    [T in DayNightModeEnum]: ThemeConfig;
  };
}

/** 组件库计划支持'element-ui', 'element-plus', 'ant-design-vue', 'ant-design', 'vant' */
export type UILib = 'element-ui' | 'element-plus' | 'ant-design-vue' | 'ant-design' | 'vant';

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

/** 主题选项 */
export interface ThemeOption {
  /** 主题css变量命名空间 默认--el */
  namespace?: string;
  /** 主题列表 */
  themeList?: UITheme[];
  /** 主题样式设置完成后的回调函数 */
  onStylesSet?: () => void;
  /** 是否包含css重置样式(reset/normalize) 默认是 */
  cssReset?: boolean;
  /** 需要适配的组件库(进行样式覆盖/主题定制)  */
  uiLibs?: UILib | UILib[];
  /** 初始主题名称；有效持久化名称优先于该字段 */
  initialThemeName?: string;
  /** 当前主题名称，由主题切换函数同步更新 */
  currentThemeName?: string;
  /** @deprecated 请使用 initialThemeName；仅为兼容旧调用保留 */
  initialThemeIndex?: number;
  /** @deprecated 请使用 currentThemeName；仅为兼容旧调用保留 */
  currentThemeIndex?: number;
  /** 注入<head>内的样式id，默认qst_theme_styles */
  styleTagId?: string;
  /** 开启自动重置样式注入功能：启用后监听新增的<style>/<link rel="stylesheet">，自动把主题样式重置到<head>末尾；默认在cssLayer启用时关闭，cssLayer:false时默认开启 */
  autoResetStyleInjection?: boolean;
  /** 添加主题样式class的目标元素，不传则默认添加主题类名到html标签上 */
  targetEl?: HTMLElement | HTMLElement[] | null;
  /** 主题样式输出的 CSS layer 名称，默认qst-ui-system；normalize 独立使用 qst-ui-normalize；设为false关闭分层 */
  cssLayer?: string | false;
  /** 主题样式注入模式，默认runtime；static 时初始化不注入全量样式，动态更新只注入主题变量 */
  styleMode?: ThemeStyleMode;
  /** 运行时 <style> 注入使用的 CSP nonce */
  styleNonce?: string;
  /** 是否将当前主题名称持久化到存储，默认true */
  persistTheme?: boolean;
  /** 主题名称持久化使用的存储key，默认qst-ui-system:theme */
  themeStorageKey?: string;
  /** 自定义主题名称持久化存储，默认window.localStorage */
  themeStorage?: Storage;
}
