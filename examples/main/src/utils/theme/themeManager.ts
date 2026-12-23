import {
  DayNightModeEnum,
  ThemeCategory,
  generateCssVarList,
  injectThemeStyle,
} from '@itshixun/qst-ui-system';
import type { UITheme } from '@itshixun/qst-ui-system';
import { GlobalEventBus } from '@/EventBus';

export const cssVarPrepend = '--el';

// 主题配置的类型： 颜色 / 数值
export enum ThemeEditorControlType {
  Color = 'color',
  Input = 'input',
}

export type ThemeEditorCategory = {
  title: string;
  category: ThemeCategory;
  configType: ThemeEditorControlType;
};

export const editorCategories: ThemeEditorCategory[] = [
  {
    title: '主题色',
    category: ThemeCategory.Color,
    configType: ThemeEditorControlType.Color,
  },
  {
    title: '文字色',
    category: ThemeCategory.TextColor,
    configType: ThemeEditorControlType.Color,
  },
  {
    title: '背景色',
    category: ThemeCategory.BgColor,
    configType: ThemeEditorControlType.Color,
  },
  {
    title: '边框色',
    category: ThemeCategory.BorderColor,
    configType: ThemeEditorControlType.Color,
  },
  {
    title: '填充色',
    category: ThemeCategory.FillColor,
    configType: ThemeEditorControlType.Color,
  },
  {
    title: '自定义附加色',
    category: ThemeCategory.ExtraColor,
    configType: ThemeEditorControlType.Color,
  },
  {
    title: '圆角',
    category: ThemeCategory.BorderRadius,
    configType: ThemeEditorControlType.Input,
  },
  {
    title: '间距',
    category: ThemeCategory.Spacing,
    configType: ThemeEditorControlType.Input,
  },
  {
    title: '字号',
    category: ThemeCategory.FontSize,
    configType: ThemeEditorControlType.Input,
  },
  {
    title: '组件大小',
    category: ThemeCategory.ComponentSize,
    configType: ThemeEditorControlType.Input,
  },
];

export const getEditorCategoryGroups = () => ({
  colorCategories: editorCategories.filter(
    (item) => item.configType === ThemeEditorControlType.Color,
  ),
  nonColorCategories: editorCategories.filter(
    (item) => item.configType === ThemeEditorControlType.Input,
  ),
});

const parseThemeCssVarList = (css: string): Record<string, string> => {
  const result: Record<string, string> = {};
  css.split(';').forEach((declaration) => {
    const separatorIndex = declaration.indexOf(':');
    if (separatorIndex === -1) return;
    const name = declaration.slice(0, separatorIndex).trim();
    const value = declaration.slice(separatorIndex + 1).trim();
    if (name.startsWith('--') && value) {
      result[name] = value;
    }
  });
  return result;
};

/** 获取指定主题与模式的完整 CSS 变量映射，供局部预览读取当前作用域的值 */
export const getThemeCssVarMap = (theme: UITheme, mode: DayNightModeEnum): Record<string, string> =>
  parseThemeCssVarList(
    generateCssVarList({
      namespace: cssVarPrepend,
      themeConfig: theme.config[mode],
      mode,
    }),
  );

/** 按模式更新主题 token；颜色无关字段可同步 light/dark 两套配置 */
export const setThemeCategoryValue = (
  theme: UITheme,
  category: ThemeCategory,
  token: string,
  value: string,
  mode: DayNightModeEnum,
  syncModes = false,
): void => {
  const targetModes = syncModes ? Object.values(DayNightModeEnum) : [mode];
  targetModes.forEach((targetMode) => {
    const categoryConfig = theme.config[targetMode][category] as Record<string, string> | undefined;
    if (categoryConfig) {
      categoryConfig[token] = value;
    }
  });
};

export const setThemeVariables = (themeList: UITheme[]) => {
  injectThemeStyle({
    themeList,
    onStylesSet: () => GlobalEventBus.emit('onSetThemeVariables'),
  });
};
