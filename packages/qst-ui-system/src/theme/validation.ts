import {
  DayNightModeEnum,
  ThemeCategory,
  type ThemeConfig,
  type ThemeConfigInput,
  type ThemeOption,
  type UITheme,
} from './types';

const RESERVED_THEME_NAMES = new Set(['qst-theme', 'dark']);
const THEME_NAME_WHITESPACE = /\s/;
const CSS_NAMESPACE_PATTERN = /^--[A-Za-z_][A-Za-z0-9_-]*$/;
const CSS_LAYER_PATTERN = /^[A-Za-z_][A-Za-z0-9_-]*(\.[A-Za-z_][A-Za-z0-9_-]*)*$/;
const TOKEN_KEY_PATTERN = /^[A-Za-z0-9_-]+$/;
const UNSAFE_CSS_VALUE_CHARS = /[;{}<>]/;
const RESERVED_TOKEN_KEYS = new Set(['__proto__', 'prototype', 'constructor']);

const hasControlCharacters = (value: string): boolean => {
  for (let index = 0; index < value.length; index++) {
    const code = value.charCodeAt(index);
    if (code <= 0x001f || code === 0x007f) return true;
  }
  return false;
};

const isObjectRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** 转义 CSS 标识符，保证任意合法主题名都能安全生成选择器 */
export const escapeCssIdentifier = (value: string): string => {
  let result = '';
  for (let index = 0; index < value.length; index++) {
    const code = value.charCodeAt(index);
    if (code === 0x0000) {
      result += '\uFFFD';
      continue;
    }
    if ((code >= 0x0001 && code <= 0x001f) || code === 0x007f) {
      result += `\\${code.toString(16)} `;
      continue;
    }
    if (index === 0 && code >= 0x0030 && code <= 0x0039) {
      result += `\\${code.toString(16)} `;
      continue;
    }
    if (index === 1 && code >= 0x0030 && code <= 0x0039 && value.charCodeAt(0) === 0x002d) {
      result += `\\${code.toString(16)} `;
      continue;
    }
    if (index === 0 && code === 0x002d && value.length === 1) {
      result += '\\-';
      continue;
    }
    if (
      code >= 0x0080 ||
      code === 0x002d ||
      code === 0x005f ||
      (code >= 0x0030 && code <= 0x0039) ||
      (code >= 0x0041 && code <= 0x005a) ||
      (code >= 0x0061 && code <= 0x007a)
    ) {
      result += value.charAt(index);
    } else {
      result += `\\${value.charAt(index)}`;
    }
  }
  return result;
};

/** 校验主题名称，阻止 classList 非法 token 和保留类名冲突 */
export function assertValidThemeName(name: unknown, label = 'theme name'): asserts name is string {
  if (typeof name !== 'string' || name.length === 0) {
    throw new TypeError(`${label} must be a non-empty string.`);
  }
  if (THEME_NAME_WHITESPACE.test(name) || hasControlCharacters(name)) {
    throw new TypeError(`${label} "${name}" cannot contain whitespace or control characters.`);
  }
  if (RESERVED_THEME_NAMES.has(name)) {
    throw new TypeError(`${label} "${name}" is reserved by qst-ui-system.`);
  }
}

/** 校验 token key 可作为 CSS 变量后缀与 UnoCSS key */
export function assertValidTokenKey(key: unknown, path = 'token key'): asserts key is string {
  if (typeof key !== 'string' || !TOKEN_KEY_PATTERN.test(key) || RESERVED_TOKEN_KEYS.has(key)) {
    throw new TypeError(`${path} "${String(key)}" must contain only letters, digits, "_" or "-" and be non-empty.`);
  }
}

/** 校验 token value 不破坏 CSS 声明结构 */
export function assertValidTokenValue(value: unknown, path: string): asserts value is string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new TypeError(`${path} must be a non-empty string.`);
  }
  if (UNSAFE_CSS_VALUE_CHARS.test(value) || hasControlCharacters(value)) {
    throw new TypeError(`${path} contains unsafe characters for a CSS custom property value.`);
  }
}

/** 校验主题 token 配置 */
export const assertValidThemeConfig = (config: ThemeConfig | ThemeConfigInput, label = 'theme config'): void => {
  if (!isObjectRecord(config)) {
    throw new TypeError(`${label} must be an object.`);
  }
  for (const category of Object.values(ThemeCategory)) {
    const tokenConfig = config[category];
    if (tokenConfig === undefined) continue;
    if (!isObjectRecord(tokenConfig)) {
      throw new TypeError(`${label}.${category} must be an object.`);
    }
    for (const [key, value] of Object.entries(tokenConfig)) {
      assertValidTokenKey(key, `${label}.${category}`);
      assertValidTokenValue(value, `${label}.${category}.${key}`);
    }
  }
};

/** 校验单个主题 */
export const assertValidTheme = (theme: UITheme, label = 'theme'): void => {
  if (!isObjectRecord(theme)) {
    throw new TypeError(`${label} must be an object.`);
  }
  assertValidThemeName(theme.name, `${label}.name`);
  if (!isObjectRecord(theme.config)) {
    throw new TypeError(`${label}.config must be an object.`);
  }
  for (const mode of Object.values(DayNightModeEnum)) {
    const modeConfig = theme.config[mode];
    if (!isObjectRecord(modeConfig)) {
      throw new TypeError(`${label}.config.${mode} must be an object.`);
    }
    assertValidThemeConfig(modeConfig, `${label}.config.${mode}`);
  }
};

/** 校验主题列表 */
export const assertValidThemeList = (themeList: readonly UITheme[] | undefined): void => {
  if (themeList === undefined) return;
  if (!Array.isArray(themeList)) {
    throw new TypeError('themeList must be an array.');
  }
  themeList.forEach((theme, index) => assertValidTheme(theme, `themeList[${index}]`));
};

/** 校验 CSS 变量命名空间 */
export function assertValidNamespace(namespace: unknown): asserts namespace is string | undefined {
  if (namespace === undefined) return;
  if (typeof namespace !== 'string' || !CSS_NAMESPACE_PATTERN.test(namespace)) {
    throw new TypeError(
      `namespace "${String(namespace)}" must start with "--" and contain only letters, digits, "_" or "-".`
    );
  }
}

/** 校验 CSS layer 名称；false 表示关闭分层 */
export function assertValidCssLayer(cssLayer: unknown): asserts cssLayer is string | false | undefined {
  if (cssLayer === undefined || cssLayer === false) return;
  if (typeof cssLayer !== 'string' || !CSS_LAYER_PATTERN.test(cssLayer)) {
    throw new TypeError(`cssLayer "${String(cssLayer)}" must be a valid CSS layer identifier or false.`);
  }
}

/** 校验主题选项中的 CSS 相关字段 */
export const assertValidThemeOption = (option: ThemeOption): void => {
  assertValidNamespace(option.namespace);
  assertValidCssLayer(option.cssLayer);
  assertValidThemeList(option.themeList);
};
