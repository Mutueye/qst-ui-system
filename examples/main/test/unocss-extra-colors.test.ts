import { createGenerator, presetUno } from 'unocss';
import { describe, expect, it } from 'vite-plus/test';
import { ThemeCategory } from '@itshixun/qst-ui-system';
import { defineTheme } from '@itshixun/qst-ui-system/generator';
import { generateUnocssTheme, qstUiPreset } from '@itshixun/qst-ui-system/unocss';
import type { UITheme } from '@itshixun/qst-ui-system';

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
      presets: [presetUno(), preset],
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
});
