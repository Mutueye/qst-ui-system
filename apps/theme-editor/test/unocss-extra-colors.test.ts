import { createGenerator } from 'unocss';
import { describe, expect, it } from 'vite-plus/test';
import { ThemeCategory } from '@itshixun/qst-ui-system';
import { defineTheme } from '@itshixun/qst-ui-system/generator';
import { generateUnocssTheme, qstUiPreset } from '@itshixun/qst-ui-system/unocss';
import type { UITheme } from '@itshixun/qst-ui-system';
import { theme as unoConfigTheme } from '../uno.config';

const createThemeList = (): UITheme[] => [
  defineTheme({
    name: 'brand',
    base: {
      [ThemeCategory.ExtraColor]: {
        brand: '#2563eb',
        shared: '#111111',
      },
    },
    light: {
      [ThemeCategory.ExtraColor]: {
        lightonly: '#f8fafc',
      },
    },
    dark: {
      [ThemeCategory.ExtraColor]: {
        darkonly: '#0f172a',
      },
    },
  }),
  defineTheme({
    name: 'second',
    base: {
      [ThemeCategory.ExtraColor]: {
        shared: '#222222',
      },
    },
    dark: {
      [ThemeCategory.ExtraColor]: {
        seconddark: '#ffffff',
      },
    },
  }),
];

describe('unocss extra colors', () => {
  it('derives extra color keys from theme list light and dark configs', () => {
    const theme = generateUnocssTheme({ themeList: createThemeList() });

    expect(theme.colors.extra).toEqual({
      brand: 'var(--el-extra-color-brand)',
      shared: 'var(--el-extra-color-shared)',
      lightonly: 'var(--el-extra-color-lightonly)',
      darkonly: 'var(--el-extra-color-darkonly)',
      seconddark: 'var(--el-extra-color-seconddark)',
    });
  });

  it('uses custom namespace and merges explicit extra color keys without duplicates', () => {
    const theme = generateUnocssTheme({
      namespace: '--app',
      themeList: createThemeList(),
      extraColorConfig: { brand: '', runtime: '' },
    });

    expect(theme.colors.extra).toEqual({
      brand: 'var(--app-extra-color-brand)',
      runtime: 'var(--app-extra-color-runtime)',
      shared: 'var(--app-extra-color-shared)',
      lightonly: 'var(--app-extra-color-lightonly)',
      darkonly: 'var(--app-extra-color-darkonly)',
      seconddark: 'var(--app-extra-color-seconddark)',
    });
  });

  it('keeps legacy positional calls compatible', () => {
    expect(generateUnocssTheme().colors.theme).toBe('var(--el-color-primary)');
    expect(generateUnocssTheme('--app').colors.theme).toBe('var(--app-color-primary)');
    expect(generateUnocssTheme('--el', { legacy: '' }).colors.extra).toEqual({
      brand: 'var(--el-extra-color-brand)',
      accent: 'var(--el-extra-color-accent)',
      highlight: 'var(--el-extra-color-highlight)',
      legacy: 'var(--el-extra-color-legacy)',
    });
  });

  it('lets qstUiPreset derive extra colors from themeList for UnoCSS utilities', async () => {
    const preset = qstUiPreset({
      themeList: createThemeList(),
      cssLayer: false,
    });
    expect(preset.theme.colors.extra.brand).toBe('var(--el-extra-color-brand)');

    const uno = await createGenerator({
      presets: [preset],
    });
    const { css } = await uno.generate(
      'bg-extra-brand text-extra-darkonly border-extra-lightonly',
      {
        preflights: false,
      },
    );

    expect(css).toContain('background-color:var(--el-extra-color-brand)');
    expect(css).toContain('color:var(--el-extra-color-darkonly)');
    expect(css).toContain('border-color:var(--el-extra-color-lightonly)');
  });

  it('exposes presetWind4-compatible theme mappings while retaining legacy fields', () => {
    const theme = generateUnocssTheme();

    expect(theme.radius.base).toBe('var(--el-border-radius-base)');
    expect(theme.text.medium).toEqual({ fontSize: 'var(--el-font-size-medium)' });
    expect(theme.leading['component-size']).toBe('var(--el-component-size)');
    expect(theme.spacing['component-size-large']).toBe('var(--el-component-size-large)');
    expect(theme.borderRadius.base).toBe('var(--el-border-radius-base)');
    expect(theme.fontSize.medium).toBe('var(--el-font-size-medium)');
    expect(theme.lineHeight['component-size']).toBe('var(--el-component-size)');
  });

  it('generates presetWind3-based QST utilities and configured breakpoints', async () => {
    const preset = qstUiPreset({ cssLayer: false });
    const uno = await createGenerator({
      presets: [preset],
      theme: unoConfigTheme,
    });
    const { css } = await uno.generate(
      'bg-primary color-text-regular rounded-base text-size-medium text-base leading-component-size p-spacing-sm w-component-size-large right-spacing-xxxs -right-spacing-xxxs bg-red-500 p-4 md:flex W1200:grid-cols-2',
      { preflights: false },
    );

    expect(css).toContain('border-radius:var(--el-border-radius-base)');
    expect(css).toContain('font-size:var(--el-font-size-medium)');
    expect(css).toContain('font-size:var(--el-font-size-base)');
    expect(css).toContain('line-height:var(--el-component-size)');
    expect(css).toContain('padding:var(--el-spacing-sm)');
    expect(css).toContain('width:var(--el-component-size-large)');
    expect(css).toContain('right:var(--el-spacing-xxxs)');
    expect(css).toContain('right:calc(var(--el-spacing-xxxs) * -1)');
    expect(css).toContain('background-color:var(--el-color-primary)');
    expect(css).toContain('color:var(--el-text-color-regular)');
    expect(css).toContain('background-color:rgb(239 68 68 / var(--un-bg-opacity))');
    expect(css).toContain('padding:1rem');
    expect(css).toContain('@media (min-width: 768px){');
    expect(css).toContain('.md\\:flex{display:flex;}');
    expect(css).toContain('@media (min-width: 1200px){');
    expect(css).toContain('.W1200\\:grid-cols-2{grid-template-columns:repeat(2,minmax(0,1fr));}');
  });

  it('includes presetWind3 capabilities and forwards presetWind3 options', async () => {
    const preset = qstUiPreset({ cssLayer: false, important: true });

    expect(preset.rules?.length).toBeGreaterThan(0);
    expect(preset.shortcuts?.length).toBeGreaterThan(0);
    expect(preset.variants?.length).toBeGreaterThan(0);
    expect(preset.preflights?.length).toBeGreaterThan(0);

    const uno = await createGenerator({ presets: [preset] });
    const { css } = await uno.generate('bg-red-500 p-4 right-spacing-xxxs', { preflights: false });

    expect(css).toContain('background-color:rgb(239 68 68 / var(--un-bg-opacity)) !important');
    expect(css).toContain('padding:1rem !important');
    expect(css).toContain('right:var(--el-spacing-xxxs) !important');
  });
});
