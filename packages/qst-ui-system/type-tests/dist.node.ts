import { defaultThemeList, defineTheme, generateThemeCss } from '../dist/generator';
import { generateUnocssTheme, qstUiPreset } from '../dist/unocss';
import { qstUiThemeCss } from '../dist/vite';
import type { ResolvedThemeConfig, ResolvedUITheme, UITheme } from '../dist/theme/types';

const theme = defineTheme({ name: 'dist-node-theme' });
const builtInThemes: ResolvedUITheme[] = defaultThemeList;
const resolvedConfig: ResolvedThemeConfig = theme.config.light;
const resolvedPrimary: string = resolvedConfig.color.primary;
const resolvedTheme: ResolvedUITheme = theme;
const legacyTheme: UITheme = resolvedTheme;
const themeCss = generateThemeCss({ themeList: [theme] });
const unoTheme = generateUnocssTheme();
const primary: string = unoTheme.colors.primary.DEFAULT;
const secondary: string = unoTheme.colors.secondary.DEFAULT;
const success: string = unoTheme.colors.success.DEFAULT;
const warning: string = unoTheme.colors.warning.DEFAULT;
const danger: string = unoTheme.colors.danger.DEFAULT;
const info: string = unoTheme.colors.info.DEFAULT;
const presetPrimary: string = qstUiPreset().theme.colors.primary.DEFAULT;
const plugin = qstUiThemeCss({ themeList: [theme] });

void [
  resolvedConfig,
  resolvedPrimary,
  builtInThemes,
  resolvedTheme,
  legacyTheme,
  themeCss,
  primary,
  secondary,
  success,
  warning,
  danger,
  info,
  presetPrimary,
  plugin,
];
