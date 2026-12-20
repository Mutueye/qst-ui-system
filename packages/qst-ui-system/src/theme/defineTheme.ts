import { DayNightModeEnum, ThemeCategory } from './types';
import type { DefineThemeOptions, ResolvedThemeConfig, ResolvedUITheme, ThemeConfigInput } from './types';
import { assertValidThemeConfig, assertValidThemeName } from './validation';

/** 默认主题（athena）token；defineTheme 以该配置为基础补全缺失项 */
export const defaultThemeConfig: ResolvedUITheme['config'] = {
  light: {
    color: {
      primary: '#217aff',
      secondary: '#217aff',
      success: '#12D678',
      warning: '#FFB115',
      danger: '#FF4D4F',
      info: '#96979C',
    },
    'text-color': {
      primary: '#131B26',
      regular: '#5F6165',
      secondary: '#96979c',
      placeholder: '#CACBD0',
      disabled: '#CACBD0',
    },
    'bg-color': {
      DEFAULT: '#FFFFFF',
      page: '#F7F8Fd',
      secondary: '#F3F5Fb',
    },
    'border-color': {
      exlighter: '#F6F7FA',
      lighter: '#F0F2F7',
      light: '#EAEDF4',
      DEFAULT: '#E1E6F0',
      dark: '#D0D5DF',
      darker: '#C8CCD7',
      exdarker: '#BEC2CF',
    },
    'fill-color': {
      blank: '#FFFFFF',
      reverse: '#000000',
      exlighter: '#FAFCFF',
      lighter: '#f8fafc',
      light: '#f5f7fa',
      DEFAULT: '#f0f2f5',
      dark: '#EEEEEE',
      darker: '#E6E8EB',
      exdarker: '#D9DDE3',
    },
    'extra-color': {},
    'border-radius': {
      small: '2px',
      base: '4px',
      large: '6px',
      huge: '8px',
      round: '20px',
      circle: '100%',
    },
    spacing: {
      xxxs: '4px',
      xxs: '8px',
      xs: '12px',
      sm: '16px',
      md: '20px',
      DEFAULT: '24px',
      lg: '28px',
      xl: '32px',
      xxl: '36px',
      xxxl: '40px',
    },
    'font-size': {
      'extra-small': '12px',
      small: '12px',
      base: '14px',
      medium: '16px',
      large: '18px',
      'extra-large': '20px',
      xxl: '24px',
      xxxl: '28px',
    },
    'component-size': {
      mini: '24px',
      small: '28px',
      DEFAULT: '36px',
      large: '40px',
    },
  },
  dark: {
    color: {
      primary: '#217aff',
      secondary: '#217aff',
      success: '#12D678',
      warning: '#FFB115',
      danger: '#FF4D4F',
      info: '#96979C',
    },
    'text-color': {
      primary: '#ffffff',
      regular: '#cfd3dc',
      secondary: '#a3a6ad',
      placeholder: '#8d9095',
      disabled: '#6c6e72',
    },
    'bg-color': {
      DEFAULT: '#28303d',
      page: '#1b2431',
      secondary: '#121B27',
    },
    'border-color': {
      exlighter: '#212833',
      lighter: '#313a47',
      light: '#3a4554',
      DEFAULT: '#444f5e',
      dark: '#576273',
      darker: '#677282',
      exdarker: '#7F8896',
    },
    'fill-color': {
      blank: 'transparent',
      reverse: '#ffffff',
      exlighter: '#252c38',
      lighter: '#222b38',
      light: '#1f2733',
      DEFAULT: '#1e2633',
      dark: '#1a222e',
      darker: '#171e29',
      exdarker: '#111821',
    },
    'extra-color': {},
    'border-radius': {
      small: '2px',
      base: '4px',
      large: '6px',
      huge: '8px',
      round: '20px',
      circle: '100%',
    },
    spacing: {
      xxxs: '4px',
      xxs: '8px',
      xs: '12px',
      sm: '16px',
      md: '20px',
      DEFAULT: '24px',
      lg: '28px',
      xl: '32px',
      xxl: '36px',
      xxxl: '40px',
    },
    'font-size': {
      'extra-small': '12px',
      small: '12px',
      base: '14px',
      medium: '16px',
      large: '18px',
      'extra-large': '20px',
      xxl: '24px',
      xxxl: '28px',
    },
    'component-size': {
      mini: '24px',
      small: '28px',
      DEFAULT: '36px',
      large: '40px',
    },
  },
};

const mergeThemeConfig = (
  defaults: ResolvedThemeConfig,
  base?: ThemeConfigInput,
  mode?: ThemeConfigInput
): ResolvedThemeConfig => ({
  [ThemeCategory.Color]: {
    ...defaults[ThemeCategory.Color],
    ...base?.[ThemeCategory.Color],
    ...mode?.[ThemeCategory.Color],
  },
  [ThemeCategory.TextColor]: {
    ...defaults[ThemeCategory.TextColor],
    ...base?.[ThemeCategory.TextColor],
    ...mode?.[ThemeCategory.TextColor],
  },
  [ThemeCategory.BgColor]: {
    ...defaults[ThemeCategory.BgColor],
    ...base?.[ThemeCategory.BgColor],
    ...mode?.[ThemeCategory.BgColor],
  },
  [ThemeCategory.BorderColor]: {
    ...defaults[ThemeCategory.BorderColor],
    ...base?.[ThemeCategory.BorderColor],
    ...mode?.[ThemeCategory.BorderColor],
  },
  [ThemeCategory.FillColor]: {
    ...defaults[ThemeCategory.FillColor],
    ...base?.[ThemeCategory.FillColor],
    ...mode?.[ThemeCategory.FillColor],
  },
  [ThemeCategory.ExtraColor]: {
    ...defaults[ThemeCategory.ExtraColor],
    ...base?.[ThemeCategory.ExtraColor],
    ...mode?.[ThemeCategory.ExtraColor],
  },
  [ThemeCategory.BorderRadius]: {
    ...defaults[ThemeCategory.BorderRadius],
    ...base?.[ThemeCategory.BorderRadius],
    ...mode?.[ThemeCategory.BorderRadius],
  },
  [ThemeCategory.Spacing]: {
    ...defaults[ThemeCategory.Spacing],
    ...base?.[ThemeCategory.Spacing],
    ...mode?.[ThemeCategory.Spacing],
  },
  [ThemeCategory.FontSize]: {
    ...defaults[ThemeCategory.FontSize],
    ...base?.[ThemeCategory.FontSize],
    ...mode?.[ThemeCategory.FontSize],
  },
  [ThemeCategory.ComponentSize]: {
    ...defaults[ThemeCategory.ComponentSize],
    ...base?.[ThemeCategory.ComponentSize],
    ...mode?.[ThemeCategory.ComponentSize],
  },
});

/**
 * 定义一个完整主题：先继承 athena 默认 token，再依次合并 base 与 light/dark 差异。
 * @param options 主题名称、共享 token 与模式差异 token
 * @returns 包含完整 10 类 token 的主题
 */
export const defineTheme = ({ name, base, light, dark }: DefineThemeOptions): ResolvedUITheme => {
  assertValidThemeName(name, 'defineTheme.name');
  if (base) assertValidThemeConfig(base, 'defineTheme.base');
  if (light) assertValidThemeConfig(light, 'defineTheme.light');
  if (dark) assertValidThemeConfig(dark, 'defineTheme.dark');

  return {
    name,
    config: {
      [DayNightModeEnum.light]: mergeThemeConfig(defaultThemeConfig.light, base, light),
      [DayNightModeEnum.dark]: mergeThemeConfig(defaultThemeConfig.dark, base, dark),
    },
  };
};
