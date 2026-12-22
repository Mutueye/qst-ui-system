import { defaultThemeList, defineTheme, generateThemeCss } from '../src/generator';
import { generateUnocssTheme, qstUiPreset } from '../src/unocss';
import { qstUiThemeCss } from '../src/vite';
import type { UnocssMainColorName } from '../src/theme/themeForUnocss';
import type { ResolvedThemeConfig, ResolvedUITheme, UITheme } from '../src/theme/types';

const theme = defineTheme({ name: 'node-theme' });
const builtInThemes: ResolvedUITheme[] = defaultThemeList;
const resolvedConfig: ResolvedThemeConfig = theme.config.light;
const resolvedPrimary: string = resolvedConfig.color.primary;
const resolvedTheme: ResolvedUITheme = theme;
const legacyTheme: UITheme = resolvedTheme;
const themeCss = generateThemeCss({ themeList: [theme] });
const unoTheme = generateUnocssTheme();
const preset = qstUiPreset();
const configuredPreset = qstUiPreset({ important: true, preflight: false });
const presetRuleCount: number = configuredPreset.rules?.length ?? 0;
const plugin = qstUiThemeCss({ themeList: [theme] });

const mainColors: Record<UnocssMainColorName, string> = {
  primary: unoTheme.colors.primary.DEFAULT,
  secondary: unoTheme.colors.secondary.DEFAULT,
  success: unoTheme.colors.success.DEFAULT,
  warning: unoTheme.colors.warning.DEFAULT,
  danger: unoTheme.colors.danger.DEFAULT,
  info: unoTheme.colors.info.DEFAULT,
};
const presetPrimary: string = preset.theme.colors.primary.DEFAULT;
const primaryLevel: string | undefined = unoTheme.colors.primary.light[1];
const radiusBase: string | undefined = unoTheme.radius.base;
const textMediumFontSize: string | undefined = unoTheme.text.medium?.fontSize;
const leadingComponentSize: string | undefined = unoTheme.leading['component-size'];
const legacyBorderRadiusBase: string | undefined = unoTheme.borderRadius.base;
const legacyFontSizeMedium: string | undefined = unoTheme.fontSize.medium;
const legacyThemeResult = generateUnocssTheme('--app');

void [
  resolvedConfig,
  resolvedPrimary,
  builtInThemes,
  resolvedTheme,
  legacyTheme,
  themeCss,
  mainColors,
  presetPrimary,
  presetRuleCount,
  primaryLevel,
  radiusBase,
  textMediumFontSize,
  leadingComponentSize,
  legacyBorderRadiusBase,
  legacyFontSizeMedium,
  plugin,
  legacyThemeResult,
];
