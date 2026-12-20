import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import {
  DayNightModeEnum,
  ThemeCategory,
  currentThemeList,
  currentThemeOption,
  defaultThemeList,
  defineTheme,
  generateThemeStyles,
  initQstTheme,
  injectThemeStyle,
  toRgb,
  updateThemeColor,
} from '@itshixun/qst-ui-system';
import type { UITheme } from '@itshixun/qst-ui-system';
import { generateCssVarEntries } from '@itshixun/qst-ui-system/unocss';

const cloneThemeList = (): UITheme[] => JSON.parse(JSON.stringify(defaultThemeList)) as UITheme[];

describe('theme runtime hardening', () => {
  beforeEach(() => {
    localStorage.clear();
    document.head.innerHTML = '';
    document.body.innerHTML = '<div id="app"></div>';
    document.documentElement.className = '';
    initQstTheme({
      themeList: [],
      styleMode: 'static',
      cssLayer: false,
      persistTheme: false,
      autoResetStyleInjection: false,
    });
  });

  it('resolves autoResetStyleInjection defaults and explicit overrides', () => {
    const originalGetElementById = document.getElementById.bind(document);
    const fakeStyle = {
      id: 'qst_theme_styles',
      tagName: 'STYLE',
      dataset: {},
      nonce: '',
      textContent: '',
      setAttribute: () => {},
      remove: () => {},
    } as unknown as HTMLStyleElement;
    const getElementById = vi
      .spyOn(document, 'getElementById')
      .mockImplementation((id) =>
        id === 'qst_theme_styles' ? fakeStyle : originalGetElementById(id),
      );

    try {
      initQstTheme({
        themeList: cloneThemeList(),
        styleMode: 'runtime',
        cssLayer: false,
        persistTheme: false,
      });
      expect(currentThemeOption.autoResetStyleInjection).toBe(true);

      initQstTheme({
        themeList: cloneThemeList(),
        styleMode: 'runtime',
        persistTheme: false,
      });
      expect(currentThemeOption.autoResetStyleInjection).toBe(false);

      initQstTheme({
        themeList: cloneThemeList(),
        styleMode: 'runtime',
        cssLayer: false,
        persistTheme: false,
        autoResetStyleInjection: false,
      });
      expect(currentThemeOption.autoResetStyleInjection).toBe(false);

      initQstTheme({
        themeList: cloneThemeList(),
        styleMode: 'runtime',
        persistTheme: false,
        autoResetStyleInjection: true,
      });
      expect(currentThemeOption.autoResetStyleInjection).toBe(true);

      initQstTheme({
        themeList: cloneThemeList(),
        styleMode: 'static',
        cssLayer: false,
        persistTheme: false,
      });
      expect(currentThemeOption.autoResetStyleInjection).toBe(false);
    } finally {
      getElementById.mockRestore();
    }
  });

  it('moves the runtime theme style to the end when auto reset is enabled', async () => {
    initQstTheme({
      themeList: cloneThemeList(),
      styleMode: 'runtime',
      cssLayer: false,
      persistTheme: false,
    });

    const lateStyle = document.createElement('style');
    lateStyle.id = 'late-style';
    document.head.appendChild(lateStyle);

    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(document.head.lastElementChild?.id).toBe('qst_theme_styles');
  });

  it('clones theme config and keeps updateThemeColor isolated from inputs', () => {
    const inputThemes = cloneThemeList();
    initQstTheme({
      themeList: inputThemes,
      styleMode: 'runtime',
      cssLayer: false,
      persistTheme: false,
    });

    updateThemeColor('athena', DayNightModeEnum.light, { primary: '#123456' });

    expect(inputThemes[0]?.config.light[ThemeCategory.Color].primary).toBe('#217aff');
    expect(defaultThemeList[0]?.config.light[ThemeCategory.Color].primary).toBe('#217aff');
    expect(currentThemeList[0]?.config.light[ThemeCategory.Color].primary).toBe('#123456');
    expect(document.getElementById('qst_theme_styles')?.textContent).toContain(
      '--el-color-primary: #123456;',
    );
  });

  it('isolates theme lists passed to injectThemeStyle', () => {
    const nextThemes = [
      defineTheme({
        name: 'custom',
        light: { color: { primary: '#abcdef' } },
      }),
    ];

    initQstTheme({
      themeList: [],
      styleMode: 'runtime',
      cssLayer: false,
      persistTheme: false,
    });
    injectThemeStyle({ themeList: nextThemes });
    updateThemeColor('custom', DayNightModeEnum.light, { primary: '#111111' });

    expect(nextThemes[0]?.config.light[ThemeCategory.Color].primary).toBe('#abcdef');
    expect(currentThemeList[0]?.config.light[ThemeCategory.Color].primary).toBe('#111111');
  });

  it('cleans previous theme classes when themeList changes or becomes empty', () => {
    const target = document.getElementById('app') as HTMLElement;
    target.classList.add('host-class');
    initQstTheme({
      themeList: cloneThemeList(),
      targetEl: target,
      initialThemeName: 'athena',
      styleMode: 'static',
      cssLayer: false,
      persistTheme: false,
    });
    expect(target.classList.contains('athena')).toBe(true);

    initQstTheme({
      themeList: [defineTheme({ name: 'custom' })],
      targetEl: target,
      styleMode: 'static',
      cssLayer: false,
      persistTheme: false,
    });
    expect(target.classList.contains('custom')).toBe(true);
    expect(target.classList.contains('athena')).toBe(false);
    expect(target.classList.contains('qst-theme')).toBe(true);
    expect(target.classList.contains('host-class')).toBe(true);

    initQstTheme({
      themeList: [],
      targetEl: target,
      styleMode: 'static',
      cssLayer: false,
      persistTheme: false,
    });
    expect(target.classList.contains('custom')).toBe(false);
    expect(target.classList.contains('qst-theme')).toBe(true);
    expect(target.classList.contains('host-class')).toBe(true);
  });

  it('keeps a valid pre-painted theme class when reinitializing', () => {
    initQstTheme({
      themeList: cloneThemeList(),
      styleMode: 'static',
      cssLayer: false,
      persistTheme: false,
    });

    document.documentElement.className = 'qst-theme uplus';
    initQstTheme({
      themeList: cloneThemeList(),
      styleMode: 'static',
      cssLayer: false,
      persistTheme: false,
    });

    expect(currentThemeOption.currentThemeName).toBe('uplus');
    expect(document.documentElement.classList.contains('uplus')).toBe(true);
  });

  it('formats RGB values and degrades non-parseable CSS colors without throwing', () => {
    expect(toRgb('#ff00ff')).toBe('255, 0, 255');
    expect(toRgb('rgba(0, 0, 0, 0.5)')).toBe('0, 0, 0');
    expect(toRgb('transparent')).toBe('0, 0, 0');

    const theme = defineTheme({
      name: 'custom-colors',
      base: {
        color: { primary: 'var(--brand-primary)' },
        'extra-color': {
          brand: 'var(--brand-color)',
          accent: 'currentColor',
          highlight: 'oklch(0.7 0.1 20)',
        },
      },
    });
    const css = generateThemeStyles({
      themeList: [theme],
      cssLayer: false,
      cssReset: false,
      uiLibs: [],
    });

    expect(css).toContain('--el-color-primary: var(--brand-primary);');
    expect(css).not.toContain('--el-color-primary-rgb');
    expect(css).not.toContain('--el-color-primary-light-1');
    expect(css).toContain('--el-extra-color-brand: var(--brand-color);');
    expect(css).not.toContain('--el-extra-color-brand-rgb');
  });

  it('rejects invalid theme names, namespaces, layers and token values', () => {
    expect(() => defineTheme({ name: 'product theme' })).toThrow(TypeError);
    expect(() => defineTheme({ name: 'dark' })).toThrow(TypeError);
    expect(() => defineTheme({ name: 'qst-theme' })).toThrow(TypeError);
    expect(() =>
      defineTheme({ name: 'safe', base: { 'extra-color': { 'bad key': '#fff' } } }),
    ).toThrow(TypeError);
    expect(() =>
      defineTheme({
        name: 'safe',
        base: { color: { primary: 'red; } body { color: blue' } },
      }),
    ).toThrow(TypeError);

    const validTheme = defineTheme({ name: 'valid' });
    expect(() =>
      initQstTheme({
        themeList: [validTheme],
        namespace: 'el',
        styleMode: 'static',
        persistTheme: false,
      }),
    ).toThrow(TypeError);
    expect(() =>
      generateThemeStyles({
        themeList: [validTheme],
        cssLayer: 'bad layer',
      }),
    ).toThrow(TypeError);

    const invalidTheme: UITheme = {
      name: 'bad theme',
      config: defaultThemeList[0]?.config ?? validTheme.config,
    };
    expect(() =>
      generateThemeStyles({
        themeList: [invalidTheme],
        cssLayer: false,
      }),
    ).toThrow(TypeError);
  });

  it('supports Unicode theme names and escapes CSS selector edge cases', () => {
    const unicodeTheme = defineTheme({ name: '我的主题' });
    const unicodeCss = generateThemeStyles({
      themeList: [unicodeTheme],
      cssLayer: false,
      cssReset: false,
      uiLibs: [],
    });
    expect(unicodeCss).toContain('.我的主题');

    const numericTheme = defineTheme({ name: '1theme' });
    const numericCss = generateThemeStyles({
      themeList: [numericTheme],
      cssLayer: false,
      cssReset: false,
      uiLibs: [],
    });
    expect(numericCss).toContain('.\\31 theme');
  });

  it('warns when unsupported uiLibs are requested', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      const theme = defineTheme({ name: 'vant-theme' });
      generateThemeStyles({
        themeList: [theme],
        uiLibs: 'vant',
        cssReset: false,
        cssLayer: false,
      });
      expect(warn).toHaveBeenCalledWith(
        expect.stringContaining('Unsupported uiLibs ignored: vant'),
      );
    } finally {
      warn.mockRestore();
    }
  });

  it('recursively generates nested CSS variable config for dashed tokens', () => {
    const result = generateCssVarEntries(['DEFAULT', 'extra-light', 'dark', 'a-b-c', 'a-b-d'], {
      namespace: '--el',
      key: ThemeCategory.BorderColor,
    });

    expect(result).toEqual({
      DEFAULT: 'var(--el-border-color)',
      extra: {
        light: 'var(--el-border-color-extra-light)',
      },
      dark: 'var(--el-border-color-dark)',
      a: {
        b: {
          c: 'var(--el-border-color-a-b-c)',
          d: 'var(--el-border-color-a-b-d)',
        },
      },
    });
  });
});
