import { presetWind3 } from 'unocss/preset-wind3';
import type { PresetWind3Options, Theme as PresetWind3Theme } from 'unocss/preset-wind3';
import type { Preflight, Preset } from 'unocss';
import { defaultThemeList } from './defaultThemeList';
import { DayNightModeEnum, ThemeCategory, cssVarCodex } from './types';
import type { ExtraColorConfig, UILib, UITheme } from './types';
import { generateThemeCss } from './utils';
import { assertValidNamespace, assertValidTokenKey } from './validation';

/** UnoCSS 主题配置的递归节点 */
export interface ConfigList {
  [key: string]: ConfigList | string;
}

/** 原始 CSS 变量配置项：字符串为 token 后缀，对象表示虚线名称产生的嵌套分组 */
export type CssVarEntry = string | Record<string, CssVarEntry[]>;

/** 保持向后兼容的 CSS 变量配置表类型 */
export type CssVarConfigType = Record<string, CssVarEntry[]>;

/** 主色名称联合类型 */
export type UnocssMainColorName = (typeof cssVarCodex)[ThemeCategory.Color][number];

/** UnoCSS 颜色配置的递归节点；索引签名使主题可赋值给 presetWind4 的 Colors */
interface UnocssColorNode {
  [key: string]: (UnocssColorNode & { DEFAULT?: string }) | string;
}

/** 单个主色在 light/dark 下的数字色阶 */
export interface UnocssColorLevels {
  [key: string]: string;
  [key: number]: string;
}

/** 单个主色对应的 UnoCSS 颜色尺度 */
export interface UnocssColorScale extends UnocssColorNode {
  DEFAULT: string;
  light: UnocssColorLevels;
  dark: UnocssColorLevels;
}

/** 单个字号对应的 Wind4 `text` 尺度 */
export interface UnocssTextScale {
  fontSize: string;
  lineHeight?: string;
  letterSpacing?: string;
}

/** UnoCSS 中 6 个主题主色的映射 */
export type UnocssMainColors = {
  [K in UnocssMainColorName]: UnocssColorScale;
};

/** `generateUnocssTheme` 返回的 UnoCSS 主题配置 */
export interface GeneratedUnocssTheme {
  width: Record<string, string>;
  height: Record<string, string>;
  maxWidth: Record<string, string>;
  maxHeight: Record<string, string>;
  minWidth: Record<string, string>;
  minHeight: Record<string, string>;
  inlineSize: Record<string, string>;
  blockSize: Record<string, string>;
  maxInlineSize: Record<string, string>;
  maxBlockSize: Record<string, string>;
  minInlineSize: Record<string, string>;
  minBlockSize: Record<string, string>;
  lineHeight: Record<string, string>;
  spacing: Record<string, string>;
  leading: Record<string, string>;
  borderRadius: Record<string, string>;
  radius: Record<string, string>;
  colors: UnocssMainColors & {
    theme: string;
    text: ConfigList;
    bg: ConfigList;
    border: ConfigList;
    fill: ConfigList;
    extra: ExtraColorConfig;
  };
  fontSize: Record<string, string>;
  text: Record<string, UnocssTextScale>;
}

const mergeCssVarEntries = (target: CssVarEntry[], source: readonly CssVarEntry[]): void => {
  for (const entry of source) {
    if (typeof entry === 'string') {
      if (!target.includes(entry)) {
        target.push(entry);
      }
      continue;
    }

    for (const [group, nestedEntries] of Object.entries(entry)) {
      const existingEntry = target.find(
        (targetEntry): targetEntry is Record<string, CssVarEntry[]> =>
          typeof targetEntry !== 'string' && group in targetEntry
      );
      const existingEntries = existingEntry?.[group];
      if (existingEntries) {
        mergeCssVarEntries(existingEntries, nestedEntries);
      } else {
        target.push({ [group]: [...nestedEntries] });
      }
    }
  }
};

/** 主题变量配置的数组转换为 UnoCSS 可用的嵌套数组：例如 `'extra-light'` 转为 `{ extra: ['light'] }` */
const transformDashedVariables = (tokens: readonly string[]): CssVarEntry[] => {
  const result: CssVarEntry[] = [];
  for (const token of tokens) {
    const parts = token.split('-');
    if (parts.length === 1) {
      if (!result.includes(token)) {
        result.push(token);
      }
      continue;
    }

    const [group, ...remainingParts] = parts;
    if (!group) {
      continue;
    }
    mergeCssVarEntries(result, [{ [group]: transformDashedVariables([remainingParts.join('-')]) }]);
  }
  return result;
};

/** 递归生成 CSS 变量配置列表，支持虚线 token 的嵌套分组 */
const buildCssVarList = (
  entries: readonly CssVarEntry[],
  namespacePrefix: string,
  keyPrefix: string,
  generateNegative: boolean
): ConfigList => {
  const list: ConfigList = {};
  for (const entry of entries) {
    if (typeof entry === 'string') {
      const isDefault = entry === 'DEFAULT';
      const configKey = isDefault ? keyPrefix || 'DEFAULT' : keyPrefix ? `${keyPrefix}-${entry}` : entry;
      const cssVarStr = isDefault ? `var(${namespacePrefix})` : `var(${namespacePrefix}-${entry})`;
      list[configKey] = cssVarStr;
      if (generateNegative) {
        list[`${configKey}-negative`] = `calc(-1 * ${cssVarStr})`;
      }
      continue;
    }

    for (const [group, nestedEntries] of Object.entries(entry)) {
      const groupKey = keyPrefix ? `${keyPrefix}-${group}` : group;
      list[groupKey] = buildCssVarList(nestedEntries, `${namespacePrefix}-${group}`, '', generateNegative);
    }
  }
  return list;
};

/**
 * 生成 CSS 变量配置列表。
 *
 * 支持以虚线分隔的 token 后缀，例如 `extra-light` 会生成
 * `{ extra: { light: 'var(--el-border-color-extra-light)' } }`。
 */
export const generateCssVarEntries = (
  tokens: readonly string[],
  options: {
    /** CSS 变量命名空间，例如 `--el` */
    namespace: string;
    /** 变量分类 key，例如 `ThemeCategory.BorderColor` */
    key: ThemeCategory;
    /** 可选，给 UnoCSS 主题配置项的 key 附加前缀 */
    keyPrefix?: string;
    /** 是否生成负值变量 */
    generateNegative?: boolean;
  }
): ConfigList => {
  const { namespace, key, keyPrefix = '', generateNegative = false } = options;
  assertValidNamespace(namespace);
  if (!Object.values(ThemeCategory).includes(key)) {
    throw new TypeError(`Invalid CSS variable category key "${String(key)}".`);
  }
  for (const token of tokens) {
    assertValidTokenKey(token, 'CSS variable token');
  }
  const entries = key.includes('color') ? transformDashedVariables(tokens) : tokens;
  return buildCssVarList(entries, `${namespace}-${key}`, keyPrefix, generateNegative);
};

/** 根据类型生成对应的 CSS 变量配置列表 */
const generateCssVarFromConfig = ({
  key,
  namespace,
  keyPrepend = '',
  generateNegative = false,
}: {
  /** 变量配置表对应的索引 key，比如 color / text-color / spacing 等 */
  key: ThemeCategory;
  /** CSS 变量命名空间，默认 `--el` */
  namespace: string;
  /** 可选，给 UnoCSS 主题配置项的 key 附加前缀 */
  keyPrepend?: string;
  /** 是否生成负值变量 */
  generateNegative?: boolean;
}): ConfigList => {
  return generateCssVarEntries(cssVarCodex[key], {
    namespace,
    key,
    keyPrefix: keyPrepend,
    generateNegative,
  });
};

/** 将已知为扁平结构的配置列表压平为 Record<string, string> */
const flattenConfigList = (list: ConfigList): Record<string, string> => {
  const result: Record<string, string> = {};
  for (const [key, value] of Object.entries(list)) {
    if (typeof value === 'string') {
      result[key] = value;
    }
  }
  return result;
};

/** 生成间距和组件尺寸变量配置 */
const getDefaultSizes = (namespace: string): Record<string, string> => ({
  ...flattenConfigList(
    generateCssVarFromConfig({
      key: ThemeCategory.Spacing,
      namespace,
      keyPrepend: 'spacing',
      generateNegative: true,
    })
  ),
  ...flattenConfigList(
    generateCssVarFromConfig({
      key: ThemeCategory.ComponentSize,
      namespace,
      keyPrepend: 'component-size',
      generateNegative: true,
    })
  ),
});

/** 生成单个主色的 UnoCSS 颜色尺度 */
const createMainColorScale = (namespace: string, colorType: UnocssMainColorName): UnocssColorScale => {
  const makeLevels = (mode: DayNightModeEnum): UnocssColorLevels => {
    const levels: UnocssColorLevels = {};
    for (let level = 1; level < 10; level++) {
      levels[level] = `var(${namespace}-color-${colorType}-${mode}-${level})`;
    }
    return levels;
  };

  return {
    DEFAULT: `var(${namespace}-color-${colorType})`,
    light: makeLevels(DayNightModeEnum.light),
    dark: makeLevels(DayNightModeEnum.dark),
  };
};

/** 生成主题色变量配置表 */
const generateMainColors = (namespace: string): UnocssMainColors => ({
  primary: createMainColorScale(namespace, 'primary'),
  secondary: createMainColorScale(namespace, 'secondary'),
  success: createMainColorScale(namespace, 'success'),
  warning: createMainColorScale(namespace, 'warning'),
  danger: createMainColorScale(namespace, 'danger'),
  info: createMainColorScale(namespace, 'info'),
});

/**
 * 生成 UnoCSS 可用的额外颜色映射。
 *
 * @param option.namespace CSS 变量命名空间，默认 `--el`
 * @param option.configkey 额外颜色变量分类名，默认 `extra-color`
 * @param option.configs 额外颜色 key 映射；只读取 key
 */
export const generateExtraColors = (option: {
  namespace?: string;
  configkey?: string;
  configs: ExtraColorConfig;
}): ExtraColorConfig => {
  const { namespace = '--el', configkey = 'extra-color', configs } = option;
  assertValidNamespace(namespace);
  assertValidTokenKey(configkey, 'configkey');
  const result: ExtraColorConfig = {};
  for (const key of Object.keys(configs)) {
    assertValidTokenKey(key, 'extra color key');
    result[key] = `var(${namespace}-${configkey}-${key})`;
  }
  return result;
};

/** 收集所有主题 light/dark 配置中的额外颜色 key，并合并显式补充项 */
const collectExtraColorConfig = (themeList: UITheme[], extraColorConfig?: ExtraColorConfig): ExtraColorConfig => {
  const keys = new Set<string>();
  for (const theme of themeList) {
    for (const mode of Object.values(DayNightModeEnum)) {
      const config = theme.config[mode]?.[ThemeCategory.ExtraColor];
      if (config) {
        for (const key of Object.keys(config)) {
          assertValidTokenKey(key, 'extra color key');
          keys.add(key);
        }
      }
    }
  }
  if (extraColorConfig) {
    for (const key of Object.keys(extraColorConfig)) {
      assertValidTokenKey(key, 'extra color key');
      keys.add(key);
    }
  }

  const result: ExtraColorConfig = {};
  for (const key of keys) {
    result[key] = extraColorConfig?.[key] ?? '';
  }
  return result;
};

/** `generateUnocssTheme` 的选项 */
export interface GenerateUnocssThemeOptions {
  /** CSS 变量命名空间，默认 `--el` */
  namespace?: string;
  /** 主题列表；自动收集各主题 light/dark ThemeConfig 中的 extra-color key */
  themeList?: UITheme[];
  /** 额外颜色 key 映射；用于兼容旧调用或补充 themeList 未声明的运行时 key */
  extraColorConfig?: ExtraColorConfig;
}

/**
 * 生成 UnoCSS 主题配置。
 *
 * 兼容旧调用 `generateUnocssTheme('--el', extraColorConfig)`，
 * 也支持 `generateUnocssTheme({ namespace, themeList, extraColorConfig })`。
 */
export const generateUnocssTheme = (
  optionsOrNamespace: string | GenerateUnocssThemeOptions = '--el',
  legacyExtraColorConfig?: ExtraColorConfig
): GeneratedUnocssTheme => {
  const options: GenerateUnocssThemeOptions =
    typeof optionsOrNamespace === 'string'
      ? {
          namespace: optionsOrNamespace,
          ...(legacyExtraColorConfig !== undefined ? { extraColorConfig: legacyExtraColorConfig } : {}),
        }
      : optionsOrNamespace;
  const { namespace = '--el', themeList = defaultThemeList, extraColorConfig } = options;
  assertValidNamespace(namespace);
  const defaultSizes = getDefaultSizes(namespace);
  const borderRadius = flattenConfigList(generateCssVarFromConfig({ key: ThemeCategory.BorderRadius, namespace }));
  const fontSize = flattenConfigList(generateCssVarFromConfig({ key: ThemeCategory.FontSize, namespace }));
  const text: Record<string, UnocssTextScale> = {};
  for (const [key, value] of Object.entries(fontSize)) {
    text[key] = { fontSize: value };
  }
  const extraColors = collectExtraColorConfig(themeList, extraColorConfig);
  return {
    width: defaultSizes,
    height: defaultSizes,
    maxWidth: defaultSizes,
    maxHeight: defaultSizes,
    minWidth: defaultSizes,
    minHeight: defaultSizes,
    inlineSize: defaultSizes,
    blockSize: defaultSizes,
    maxInlineSize: defaultSizes,
    maxBlockSize: defaultSizes,
    minInlineSize: defaultSizes,
    minBlockSize: defaultSizes,
    lineHeight: defaultSizes,
    spacing: defaultSizes,
    leading: defaultSizes,
    borderRadius,
    radius: borderRadius,
    colors: {
      theme: `var(${namespace}-color-primary)`,
      ...generateMainColors(namespace),
      text: generateCssVarFromConfig({ key: ThemeCategory.TextColor, namespace }),
      bg: generateCssVarFromConfig({ key: ThemeCategory.BgColor, namespace }),
      border: generateCssVarFromConfig({ key: ThemeCategory.BorderColor, namespace }),
      fill: generateCssVarFromConfig({ key: ThemeCategory.FillColor, namespace }),
      extra: generateExtraColors({ configs: extraColors, namespace }),
    },
    fontSize,
    text,
  };
};

/** 判断是否为可递归合并的普通对象 */
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** 深度合并主题对象；override 中的值优先，数组视为不可拆分值 */
const mergeThemeObjects = (base: object, override: object): Record<string, unknown> => {
  const result: Record<string, unknown> = { ...base };
  for (const [key, value] of Object.entries(override)) {
    const current = result[key];
    result[key] = isRecord(current) && isRecord(value) ? mergeThemeObjects(current, value) : value;
  }
  return result;
};

/** `qstUiPreset` 的选项 */
export interface QstUiUnoPresetOptions extends PresetWind3Options {
  /** 构建期主题列表，默认使用 defaultThemeList */
  themeList?: UITheme[];
  /** CSS 变量命名空间，默认 `--el` */
  namespace?: string;
  /** 是否包含 normalize/reset 样式 */
  cssReset?: boolean;
  /** 需要适配的组件库 */
  uiLibs?: UILib | UILib[];
  /** 主题 CSS layer，false 表示关闭分层 */
  cssLayer?: string | false;
  /** 额外颜色 key 映射；可选补充 themeList 未声明的 key */
  extraColorConfig?: ExtraColorConfig;
}

/** UnoCSS preflight 结构 */
export type QstUiUnoPreflight = Preflight<PresetWind3Theme>;

/** 基于 presetWind3 的 UnoCSS preset 结构 */
export type QstUiUnoPreset = Preset<PresetWind3Theme> & {
  name: string;
  theme: GeneratedUnocssTheme & PresetWind3Theme;
  preflights: QstUiUnoPreflight[];
};

/**
 * QST UnoCSS preset。
 *
 * 基于 UnoCSS `presetWind3` 实现，内置 QST 主题映射与静态主题 CSS preflight。
 * 使用 qst-ui-system + UnoCSS 时应将其作为唯一 Wind 基础 preset，不要重复注册
 * `presetWind3()` 或 `presetWind4()`。
 */
export const qstUiPreset = (options: QstUiUnoPresetOptions = {}): QstUiUnoPreset => {
  const {
    themeList = defaultThemeList,
    namespace = '--el',
    cssReset,
    uiLibs,
    cssLayer,
    extraColorConfig,
    ...wind3Options
  } = options;
  const basePreset = presetWind3(wind3Options);
  const qstTheme = generateUnocssTheme({
    namespace,
    themeList,
    ...(extraColorConfig !== undefined ? { extraColorConfig } : {}),
  });
  const theme = mergeThemeObjects(basePreset.theme ?? {}, qstTheme) as unknown as GeneratedUnocssTheme &
    PresetWind3Theme;
  const qstPreflight: QstUiUnoPreflight = {
    getCSS: () =>
      generateThemeCss({
        themeList,
        namespace,
        ...(cssReset !== undefined ? { cssReset } : {}),
        ...(uiLibs !== undefined ? { uiLibs } : {}),
        ...(cssLayer !== undefined ? { cssLayer } : {}),
      }).css,
  };

  return {
    ...basePreset,
    name: 'qst-ui-system',
    theme,
    preflights: [qstPreflight, ...(basePreset.preflights ?? [])],
  };
};
