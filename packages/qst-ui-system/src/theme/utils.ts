import { mix, parseToRgba, toHex } from 'color2k';
import normalizeStyles from '../styles/css/normalize.css';
import overrideElementPlusStyles from '../styles/css/override_element_plus.css';
import { DayNightModeEnum, MixModeEnum, ThemeCategory } from './types';
import type { ThemeConfig, ThemeCssParts, ThemeOption, UILib, UITheme } from './types';
import {
  assertValidCssLayer,
  assertValidNamespace,
  assertValidThemeConfig,
  assertValidThemeName,
  assertValidThemeOption,
  escapeCssIdentifier,
} from './validation';

/** 默认主题 CSS layer 名称 */
export const DEFAULT_CSS_LAYER = 'qst-ui-system';

/** normalize/reset 样式独立 CSS layer 名称，位于库层顺序最前 */
export const DEFAULT_NORMALIZE_CSS_LAYER = 'qst-ui-normalize';

/** 通用主题目标类名，与主题名类并存 */
export const THEME_BASE_CLASS = 'qst-theme';

const SUPPORTED_UI_LIB_SET = new Set<UILib>(['element-plus']);
const warnedUnsupportedUiLibs = new Set<string>();

const stripCssCharset = (css: string) => css.replace(/@charset\s+["'][^"']+["'];\s*/gi, '');

/**
 * 将 color2k 支持的颜色字符串转换为 `r, g, b` 字符串。
 *
 * @param color 支持的颜色字符串，例如 `#ff00ff` 或 `rgba(0, 0, 0, 1)`
 * @returns RGB 通道值，例如 `255, 255, 255`
 */
export const toRgb = (color: string): string => {
  const [red, green, blue] = parseToRgba(color);
  return `${red}, ${green}, ${blue}`;
};

/** 生成主题主色色阶时使用的基色 */
export const mixModeBaseColors: Record<DayNightModeEnum, Record<MixModeEnum, string>> = {
  [DayNightModeEnum.light]: {
    [MixModeEnum.light]: '#FFFFFF',
    [MixModeEnum.dark]: '#000000',
  },
  // light & dark are reversed in dark mode
  [DayNightModeEnum.dark]: {
    [MixModeEnum.light]: '#000000',
    [MixModeEnum.dark]: '#FFFFFF',
  },
};

const parseRgbaSafely = (color: string): [number, number, number, number] | null => {
  try {
    return parseToRgba(color);
  } catch {
    return null;
  }
};

const tryMixToHex = (color: string, baseColor: string, weight: number): string | null => {
  try {
    return toHex(mix(color, baseColor, weight));
  } catch {
    return null;
  }
};

/** 生成单个主题模式的 CSS 变量列表 */
export const generateCssVarList = ({
  namespace,
  themeConfig,
  mode,
  generateRgb = true,
  format = false,
  generateColorLevels = true,
}: {
  /** CSS 变量命名空间，例如 `--el` */
  namespace: string;
  /** 当前模式的完整或部分主题 token 配置 */
  themeConfig: ThemeConfig;
  /** 日间/夜间模式 */
  mode: DayNightModeEnum;
  /** 是否生成 `*-rgb` 变量 */
  generateRgb?: boolean;
  /** 是否按行格式化 CSS */
  format?: boolean;
  /** 是否生成主色 18 层色阶 */
  generateColorLevels?: boolean;
}): string => {
  assertValidNamespace(namespace);
  assertValidThemeConfig(themeConfig, 'themeConfig');

  let styleStr = '';
  const formatStr = format ? '\n' : '';
  for (const configKey of Object.values(ThemeCategory)) {
    const oneConfig = themeConfig[configKey];
    if (!oneConfig) continue;
    for (const [valKey, rawValue] of Object.entries(oneConfig)) {
      if (rawValue === undefined) continue;
      const value = String(rawValue);
      const cssVarName = valKey === 'DEFAULT' ? `${namespace}-${configKey}` : `${namespace}-${configKey}-${valKey}`;
      styleStr += `${cssVarName}: ${value};` + formatStr;

      const isColorVariable = cssVarName.toLowerCase().includes('color');
      const rgba = isColorVariable ? parseRgbaSafely(value) : null;
      if (rgba && generateRgb) {
        styleStr += `${cssVarName}-rgb: ${rgba[0]}, ${rgba[1]}, ${rgba[2]};` + formatStr;
      }

      if (rgba && configKey === ThemeCategory.Color && generateColorLevels) {
        for (const mixMode of Object.values(MixModeEnum)) {
          const baseColor = mixModeBaseColors[mode][mixMode];
          for (let level = 1; level < 10; level++) {
            const mixedColor = tryMixToHex(value, baseColor, level * 0.1);
            if (mixedColor === null) continue;
            styleStr += `${cssVarName}-${mixMode}-${level}: ${mixedColor};` + formatStr;
          }
        }
      }
    }
  }

  // 关联冗余的 element 变量到已赋值的变量
  if (themeConfig[ThemeCategory.Color]?.danger) {
    styleStr += `${namespace}-color-error: var(${namespace}-color-danger);` + formatStr;
  }
  if (themeConfig[ThemeCategory.BgColor]?.DEFAULT) {
    styleStr += `${namespace}-bg-color-overlay: var(${namespace}-bg-color);` + formatStr;
  }

  return styleStr;
};

/** 生成 normalize/reset 样式 */
const generateNormalizeStyles = (option: ThemeOption): string => {
  const cssReset = option.cssReset ?? true;
  return cssReset ? stripCssCharset(normalizeStyles) : '';
};

const warnUnsupportedUiLibs = (uiLibs: readonly UILib[]) => {
  const unsupported = [...new Set(uiLibs.filter((lib) => !SUPPORTED_UI_LIB_SET.has(lib)))];
  if (unsupported.length === 0) return;
  const warningKey = unsupported.sort().join(',');
  if (warnedUnsupportedUiLibs.has(warningKey)) return;
  warnedUnsupportedUiLibs.add(warningKey);
  const runtimeConsole = (globalThis as { console?: { warn: (...args: unknown[]) => void } }).console;
  runtimeConsole?.warn(
    `[qst-ui-system] Unsupported uiLibs ignored: ${unsupported.join(', ')}. Currently only "element-plus" is implemented.`
  );
};

/** 生成包含通用主题类与所有主题名的根选择器集合 */
const getThemeSelectors = (themeList: readonly UITheme[]): string[] => [
  ...new Set([`.${THEME_BASE_CLASS}`, ...themeList.map((theme) => `.${escapeCssIdentifier(theme.name)}`)]),
];

/** 生成局部 light/dark 模式选择器，覆盖同元素、后代和祖先三类组合 */
const getLocalModeSelectors = (themeSelectors: readonly string[], namespace: string) => {
  const selectorsFor = (mode: DayNightModeEnum) => {
    const modeClass = `${namespace}-${mode}`;
    return themeSelectors.flatMap((selector) => [
      `${selector}.${modeClass}`,
      `${selector} .${modeClass}`,
      `.${modeClass} ${selector}`,
    ]);
  };

  return {
    light: selectorsFor(DayNightModeEnum.light),
    dark: selectorsFor(DayNightModeEnum.dark),
  };
};

const generateComponentOverrideStyles = (option: ThemeOption): string => {
  assertValidThemeOption(option);
  const namespace = option.namespace ?? '--el';
  const uiLibs = option.uiLibs ?? 'element-plus';
  const themeList = option.themeList ?? [];

  const uiLibsList: UILib[] = typeof uiLibs === 'string' ? [uiLibs] : uiLibs;
  warnUnsupportedUiLibs(uiLibsList);

  let styleStr = '';
  if (uiLibsList.includes('element-plus')) {
    styleStr += stripCssCharset(overrideElementPlusStyles).split('--el').join(namespace);
  }

  const themeSelectors = getThemeSelectors(themeList);
  const localModeSelectors = getLocalModeSelectors(themeSelectors, namespace);
  const componentScopeSelectors = [...themeSelectors, ...localModeSelectors.dark, ...localModeSelectors.light];
  const replacePlaceholder = (styles: string, placeholder: string, replacement: string) =>
    styles.split(placeholder).join(replacement);

  styleStr = replacePlaceholder(
    styleStr,
    '.theme-name-placeholder.dark',
    [...themeSelectors.map((selector) => `${selector}.dark`), ...localModeSelectors.dark].join(',')
  );
  styleStr = replacePlaceholder(
    styleStr,
    '.dark .theme-name-placeholder',
    themeSelectors.map((selector) => `.dark ${selector}`).join(',')
  );
  styleStr = replacePlaceholder(styleStr, '.theme-name-placeholder', componentScopeSelectors.join(','));
  styleStr += generateThemeBaseRule(namespace, `.${THEME_BASE_CLASS}`);

  return styleStr;
};

/** 生成初始化样式和组件库全局覆盖样式 */
export const generateResetStyles = (option: ThemeOption): string => {
  assertValidThemeOption(option);
  return `${generateNormalizeStyles(option)}${generateComponentOverrideStyles(option)}`;
};

const generateThemeBaseRule = (namespace: string, selector: string) => {
  return `${selector} { font-size: var(${namespace}-font-size-base); ${namespace}-color-white: #ffffff; ${namespace}-color-black: #000000; }`;
};

/** 生成单个主题名对应的基础规则 */
export const generateBaseStyles = (namespace: string, themeName: string): string => {
  assertValidNamespace(namespace);
  assertValidThemeName(themeName);
  return generateThemeBaseRule(namespace, `.${escapeCssIdentifier(themeName)}`);
};

/** 只生成各主题 light/dark 的 CSS 变量块与主题基础规则，不包含 reset/overlay */
export const generateThemeVariableStyles = (option: ThemeOption): string => {
  assertValidThemeOption(option);
  const namespace = option.namespace ?? '--el';
  const themeList = option.themeList ?? [];
  let styleStr = '';

  for (const theme of themeList) {
    const themeSelector = `.${escapeCssIdentifier(theme.name)}`;
    const localModeSelectors = getLocalModeSelectors([themeSelector], namespace);
    for (const mode of Object.values(DayNightModeEnum)) {
      const themeStyleStr = generateCssVarList({
        namespace,
        themeConfig: theme.config[mode],
        mode,
      });
      const modeSelectors =
        mode === DayNightModeEnum.light
          ? [`${themeSelector}`, `${themeSelector}.${mode}`, ...localModeSelectors.light]
          : [`${themeSelector}.${mode}`, ...localModeSelectors.dark];
      styleStr += `${modeSelectors.join(', ')} { color-scheme: ${mode}; ${themeStyleStr} }`;
      // 在模式作用域上重新声明默认字色，避免继承根节点已计算的 color；使用 :where 保持零优先级，不覆盖显式字色。
      styleStr += `:where(${modeSelectors.join(', ')}) { color: var(${namespace}-text-color-primary); }`;
    }
    styleStr += generateThemeBaseRule(namespace, themeSelector);
  }
  return styleStr;
};

/** 按 cssLayer 包装原始主题 CSS；false 时保持未分层输出。传入 normalizeStyles 时将其放入最低优先级独立层 */
export const wrapThemeStyles = (
  rawStyles: string,
  cssLayer: ThemeOption['cssLayer'] = DEFAULT_CSS_LAYER,
  normalizeStyles = ''
): string => {
  assertValidCssLayer(cssLayer);
  if (!cssLayer) {
    return normalizeStyles ? `${normalizeStyles}${rawStyles}` : rawStyles;
  }

  const layers = normalizeStyles ? [DEFAULT_NORMALIZE_CSS_LAYER, 'element-plus', cssLayer] : ['element-plus', cssLayer];
  const layerOrder = [...new Set(layers)].join(', ');
  const normalizeBlock = normalizeStyles ? `@layer ${DEFAULT_NORMALIZE_CSS_LAYER} {\n${normalizeStyles}\n}\n` : '';
  return `@layer ${layerOrder};\n${normalizeBlock}@layer ${cssLayer} {\n${rawStyles}\n}`;
};

/** 生成拆分后的基础样式、主题变量样式与完整静态 CSS */
export const generateThemeCss = (option: ThemeOption): ThemeCssParts => {
  assertValidThemeOption(option);
  const normalize = generateNormalizeStyles(option);
  const overrideStyles = generateComponentOverrideStyles(option);
  const base = `${normalize}${overrideStyles}`;
  const variables = generateThemeVariableStyles(option);
  const css = wrapThemeStyles(`${overrideStyles} ${variables}`, option.cssLayer, normalize);
  return { base, variables, css };
};

/** 生成完整主题 CSS；保持原有导出与行为兼容 */
export const generateThemeStyles = (option: ThemeOption): string => generateThemeCss(option).css;
