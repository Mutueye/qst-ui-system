import { createGenerator, presetWind4 } from 'unocss';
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
      presets: [presetWind4(), preset],
    });
    const { css } = await uno.generate(
      'bg-extra-brand text-extra-darkonly border-extra-lightonly',
      {
        preflights: false,
      },
    );

    expect(css).toContain(
      'background-color:color-mix(in srgb, var(--el-extra-color-brand) var(--un-bg-opacity), transparent)',
    );
    expect(css).toContain(
      'color:color-mix(in srgb, var(--el-extra-color-darkonly) var(--un-text-opacity), transparent)',
    );
    expect(css).toContain(
      'border-color:color-mix(in srgb, var(--el-extra-color-lightonly) var(--un-border-opacity), transparent)',
    );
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

  it('generates presetWind4 utilities for QST theme tokens and configured breakpoints', async () => {
    const preset = qstUiPreset({ cssLayer: false });
    const uno = await createGenerator({
      presets: [presetWind4(), preset],
      theme: unoConfigTheme,
    });
    const { css } = await uno.generate(
      'bg-primary color-text-regular rounded-base text-size-medium text-base leading-component-size p-spacing-sm w-component-size-large md:flex W1200:grid-cols-2',
      { preflights: false },
    );

    expect(css).toContain('border-radius:var(--radius-base)');
    expect(css).toContain('font-size:var(--text-medium-fontSize)');
    expect(css).toContain('font-size:var(--text-base-fontSize)');
    expect(css).toContain('line-height:var(--leading-component-size)');
    expect(css).toContain('padding:var(--spacing-spacing-sm)');
    expect(css).toContain('width:var(--spacing-component-size-large)');
    expect(css).toContain('color-mix(in srgb, var(--el-color-primary)');
    expect(css).toContain('color-mix(in srgb, var(--el-text-color-regular)');
    expect(css).toContain('@media (min-width: 768px){');
    expect(css).toContain('.md\\:flex{display:flex;}');
    expect(css).toContain('@media (min-width: 1200px){');
    expect(css).toContain('.W1200\\:grid-cols-2{grid-template-columns:repeat(2,minmax(0,1fr));}');
  });
});
