import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import postcss, { type AtRule } from 'postcss';
import { createGenerator } from 'unocss';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import {
  DEFAULT_NORMALIZE_CSS_LAYER,
  DayNightModeEnum,
  THEME_BASE_CLASS,
  currentThemeOption,
  defaultThemeList,
  generateResetStyles,
  generateThemeCss,
  generateThemeStyles,
  generateThemeVariableStyles,
  injectThemeStyle,
  initQstTheme,
  setThemeClassByName,
  updateThemeColor,
  wrapThemeStyles,
} from '@itshixun/qst-ui-system';
import {
  defaultThemeList as generatorDefaultThemeList,
  defineTheme as generatorDefineTheme,
  generateThemeCss as generatorGenerateThemeCss,
} from '@itshixun/qst-ui-system/generator';
import { QST_UI_THEME_VIRTUAL_MODULE_ID, qstUiThemeCss } from '@itshixun/qst-ui-system/vite';
import { generateUnocssTheme, qstUiPreset } from '@itshixun/qst-ui-system/unocss';
import type { UITheme } from '@itshixun/qst-ui-system';

const cloneThemeList = (): UITheme[] => JSON.parse(JSON.stringify(defaultThemeList)) as UITheme[];
const cliPath = resolve(process.cwd(), '../../packages/qst-ui-system/bin/qst-ui-theme.mjs');

const parseLayeredCss = (css: string) => {
  const root = postcss.parse(css);
  const layerStatements: AtRule[] = [];
  const layerBlocks = new Map<string, AtRule>();
  root.each((node) => {
    if (node.type !== 'atrule' || node.name !== 'layer') return;
    if (node.nodes) {
      layerBlocks.set(node.params, node);
    } else {
      layerStatements.push(node);
    }
  });
  return { layerStatements, layerBlocks };
};

const getCssRules = (css: string) => {
  const rules: Array<{ selectors: string[]; declarations: Record<string, string> }> = [];
  postcss.parse(css).walkRules((rule) => {
    const declarations: Record<string, string> = {};
    rule.walkDecls((declaration) => {
      declarations[declaration.prop] = declaration.value;
    });
    rules.push({ selectors: [...rule.selectors], declarations });
  });
  return rules;
};

describe('static theme css support', () => {
  beforeEach(() => {
    localStorage.clear();
    document.head.innerHTML = '';
    document.body.innerHTML = '<div id="app"></div>';
    document.documentElement.className = '';
  });

  it('splits normalize into the lowest layer and keeps overrides and variables in the theme layer', () => {
    const option = {
      themeList: cloneThemeList(),
      cssReset: true,
      cssLayer: 'qst-ui-system',
      namespace: '--el',
      uiLibs: 'element-plus' as const,
    };
    const parts = generateThemeCss(option);
    const { layerStatements, layerBlocks } = parseLayeredCss(parts.css);

    expect(layerStatements.map((rule) => rule.params)).toEqual([
      'qst-ui-normalize, element-plus, qst-ui-system',
    ]);
    expect(layerBlocks.has('qst-ui-normalize')).toBe(true);
    expect(layerBlocks.has('qst-ui-system')).toBe(true);
    expect(layerBlocks.has('element-plus')).toBe(false);

    const normalizeCss = layerBlocks.get('qst-ui-normalize')?.toString() ?? '';
    const themeCss = layerBlocks.get('qst-ui-system')?.toString() ?? '';
    expect(normalizeCss).toContain('box-sizing:inherit');
    expect(normalizeCss).toContain('.clearfix::after');
    expect(normalizeCss).not.toContain('.el-button');
    expect(themeCss).toContain('.el-button');
    expect(themeCss).not.toContain('.clearfix::after');
    expect(themeCss).toContain('--el-color-primary');
    expect(themeCss).toContain('.qst-theme');
    expect(themeCss).toContain('.qst-theme.dark');
    expect(themeCss).not.toContain('.theme-name-placeholder');
    expect(parts.css).not.toContain('@layer element-plus, qst-ui-system;');

    expect(parts.base).toContain('box-sizing:inherit');
    expect(parts.base).toContain('.qst-theme');
    expect(parts.base).not.toContain('.theme-name-placeholder');
    expect(parts.variables.match(/\.athena \{ font-size:/g)).toHaveLength(1);
    expect(generateThemeStyles(option)).toBe(parts.css);
    expect(generateThemeVariableStyles(option)).toBe(parts.variables);
    expect(generateResetStyles(option)).toBe(parts.base);

    expect(wrapThemeStyles('raw', false)).toBe('raw');
    expect(wrapThemeStyles('raw', 'custom')).toBe(
      '@layer element-plus, custom;\n@layer custom {\nraw\n}',
    );
    expect(wrapThemeStyles('raw', 'custom', 'normalize')).toBe(
      '@layer qst-ui-normalize, element-plus, custom;\n@layer qst-ui-normalize {\nnormalize\n}\n@layer custom {\nraw\n}',
    );
  });

  it('restores the selectors removed from normalize in 0a51dfc inside the normalize layer', () => {
    const parts = generateThemeCss({
      themeList: cloneThemeList(),
      cssReset: true,
      cssLayer: 'qst-ui-system',
      namespace: '--el',
      uiLibs: 'element-plus' as const,
    });
    const { layerBlocks } = parseLayeredCss(parts.css);
    const normalizeRule = layerBlocks
      .get('qst-ui-normalize')
      ?.nodes?.find((node) => node.type === 'rule');

    expect(normalizeRule?.selectors).toEqual([
      'html',
      'body',
      'body div',
      'span',
      'object',
      'iframe',
      'abbr',
      'address',
      'cite',
      'code',
      'del',
      'dfn',
      'em',
      'img',
      'ins',
      'kbd',
      'q',
      'samp',
      'small',
      'strong',
      'var',
      'b',
      'i',
      'fieldset',
      'form',
      'label',
      'legend',
      'table',
      'caption',
      'tbody',
      'tfoot',
      'thead',
      'tr',
      'th',
      'td',
      'article',
      'aside',
      'figure',
      'footer',
      'header',
      'menu',
      'nav',
      'section',
      'time',
      'mark',
      'audio',
      'video',
      'details',
      'summary',
    ]);
    expect(layerBlocks.get('qst-ui-system')?.toString()).not.toContain('body div');
    expect(parts.base).toContain('body div');
  });

  it('redeclares element-plus derived variables on local light and dark scopes', () => {
    const themeList = cloneThemeList();
    const parts = generateThemeCss({
      themeList,
      namespace: '--el',
      uiLibs: 'element-plus',
      cssLayer: false,
    });
    const baseRules = getCssRules(parts.base);
    const overrideRule = baseRules.find(
      (rule) => rule.declarations['--el-disabled-bg-color'] === 'var(--el-fill-color-light)',
    );

    expect(overrideRule).toBeTruthy();
    expect(overrideRule?.declarations['--el-disabled-text-color']).toBe(
      'var(--el-text-color-placeholder)',
    );
    expect(overrideRule?.declarations['--el-disabled-border-color']).toBe(
      'var(--el-border-color-light)',
    );
    expect(overrideRule?.declarations['--el-border']).toBe(
      'var(--el-border-width) var(--el-border-style) var(--el-border-color)',
    );

    const themeSelectors = [THEME_BASE_CLASS, ...themeList.map((theme) => theme.name)];
    for (const themeSelector of themeSelectors) {
      expect(overrideRule?.selectors).toContain(`.${themeSelector}.--el-dark`);
      expect(overrideRule?.selectors).toContain(`.${themeSelector} .--el-dark`);
      expect(overrideRule?.selectors).toContain(`.--el-dark .${themeSelector}`);
      expect(overrideRule?.selectors).toContain(`.${themeSelector}.--el-light`);
      expect(overrideRule?.selectors).toContain(`.${themeSelector} .--el-light`);
      expect(overrideRule?.selectors).toContain(`.--el-light .${themeSelector}`);
    }

    const darkMaskRule = baseRules.find(
      (rule) =>
        rule.declarations['--el-mask-color'] === 'rgb(0 0 0 / 80%)' &&
        rule.selectors.includes('.athena.dark'),
    );
    expect(darkMaskRule?.selectors).toContain('.athena.--el-dark');
    expect(darkMaskRule?.selectors).toContain('.athena .--el-dark');
    expect(darkMaskRule?.selectors).toContain('.--el-dark .athena');

    const legacyDarkMaskRule = baseRules.find(
      (rule) =>
        rule.declarations['--el-mask-color'] === 'rgb(0 0 0 / 80%)' &&
        rule.selectors.includes('.dark .athena'),
    );
    expect(legacyDarkMaskRule).toBeTruthy();
  });

  it('emits local mode selectors for theme variables and custom namespaces', () => {
    const themeList = cloneThemeList();
    const parts = generateThemeCss({
      themeList,
      namespace: '--el',
      uiLibs: 'element-plus',
      cssLayer: false,
    });
    const variableRules = getCssRules(parts.variables);

    for (const theme of themeList) {
      const darkRule = variableRules.find(
        (rule) =>
          rule.declarations['color-scheme'] === 'dark' &&
          rule.selectors.includes(`.${theme.name}.dark`),
      );
      expect(darkRule?.selectors).toContain(`.${theme.name}.--el-dark`);
      expect(darkRule?.selectors).toContain(`.${theme.name} .--el-dark`);
      expect(darkRule?.selectors).toContain(`.--el-dark .${theme.name}`);

      const lightRule = variableRules.find(
        (rule) =>
          rule.declarations['color-scheme'] === 'light' &&
          rule.selectors.includes(`.${theme.name}.light`),
      );
      expect(lightRule?.selectors).toContain(`.${theme.name}.--el-light`);
      expect(lightRule?.selectors).toContain(`.${theme.name} .--el-light`);
      expect(lightRule?.selectors).toContain(`.--el-light .${theme.name}`);
    }

    const customParts = generateThemeCss({
      themeList,
      namespace: '--foo',
      uiLibs: 'element-plus',
      cssLayer: false,
    });
    const customOverrideRule = getCssRules(customParts.base).find(
      (rule) => rule.declarations['--foo-disabled-bg-color'] === 'var(--foo-fill-color-light)',
    );
    expect(customOverrideRule?.selectors).toContain('.athena.--foo-dark');
    expect(customOverrideRule?.selectors).toContain('.athena .--foo-dark');
    expect(customOverrideRule?.selectors).toContain('.--foo-dark .athena');
    expect(customOverrideRule?.selectors).toContain('.athena.--foo-light');
    expect(customOverrideRule?.selectors).toContain('.athena .--foo-light');
    expect(customOverrideRule?.selectors).toContain('.--foo-light .athena');

    const customDarkVariableRule = getCssRules(customParts.variables).find(
      (rule) =>
        rule.declarations['color-scheme'] === 'dark' && rule.selectors.includes('.athena.dark'),
    );
    expect(customDarkVariableRule?.selectors).toContain('.athena.--foo-dark');
  });

  it('sets default text color on local light and dark scopes with zero specificity', () => {
    const themeList = cloneThemeList();
    const parts = generateThemeCss({
      themeList,
      namespace: '--el',
      uiLibs: 'element-plus',
      cssLayer: false,
    });
    const colorRules = getCssRules(parts.variables).filter(
      (rule) => rule.declarations.color === 'var(--el-text-color-primary)',
    );

    expect(colorRules).toHaveLength(themeList.length * 2);

    for (const theme of themeList) {
      const darkColorRule = colorRules.find((rule) =>
        rule.selectors.some((selector) => selector.includes(`.${theme.name}.dark`)),
      );
      expect(darkColorRule).toBeTruthy();
      const darkSelector = darkColorRule?.selectors.join(', ') ?? '';
      expect(darkSelector.startsWith(':where(')).toBe(true);
      expect(darkSelector).toContain(`.${theme.name}.--el-dark`);
      expect(darkSelector).toContain(`.${theme.name} .--el-dark`);
      expect(darkSelector).toContain(`.--el-dark .${theme.name}`);

      const lightColorRule = colorRules.find((rule) =>
        rule.selectors.some((selector) => selector.includes(`.${theme.name}.light`)),
      );
      expect(lightColorRule).toBeTruthy();
      const lightSelector = lightColorRule?.selectors.join(', ') ?? '';
      expect(lightSelector.startsWith(':where(')).toBe(true);
      expect(lightSelector).toContain(`.${theme.name}.--el-light`);
      expect(lightSelector).toContain(`.${theme.name} .--el-light`);
      expect(lightSelector).toContain(`.--el-light .${theme.name}`);
    }

    const customParts = generateThemeCss({
      themeList,
      namespace: '--foo',
      uiLibs: 'element-plus',
      cssLayer: false,
    });
    const customColorRule = getCssRules(customParts.variables).find(
      (rule) =>
        rule.declarations.color === 'var(--foo-text-color-primary)' &&
        rule.selectors.some((selector) => selector.includes('.athena.dark')),
    );
    expect(customColorRule?.selectors[0]).toContain('.athena.--foo-dark');
    expect(customColorRule?.selectors[0]).toContain('.athena .--foo-dark');
    expect(customColorRule?.selectors[0]).toContain('.--foo-dark .athena');
  });

  it('supports custom theme layers, cssReset false, and cssLayer false', () => {
    const baseOption = {
      themeList: cloneThemeList(),
      namespace: '--el',
      uiLibs: 'element-plus' as const,
    };

    const custom = generateThemeCss({ ...baseOption, cssLayer: 'host-theme' });
    expect(custom.css).toContain('@layer qst-ui-normalize, element-plus, host-theme;');
    expect(custom.css).toContain('@layer host-theme {');
    expect(custom.css).not.toContain('@layer qst-ui-system');

    const noReset = generateThemeCss({ ...baseOption, cssReset: false });
    expect(noReset.css).toContain('@layer element-plus, qst-ui-system;');
    expect(noReset.css).not.toContain('@layer qst-ui-normalize');
    expect(noReset.css).not.toContain('.clearfix::after');
    expect(noReset.css).toContain('.el-button');

    const unlayered = generateThemeCss({ ...baseOption, cssLayer: false });
    expect(unlayered.css).not.toContain('@layer');
    expect(unlayered.css).toContain('.clearfix::after');
    expect(unlayered.css).toContain('.el-button');
    expect(unlayered.css).toContain('--el-color-primary');
    expect(DEFAULT_NORMALIZE_CSS_LAYER).toBe('qst-ui-normalize');
  });

  it('injects normalize in the lowest layer during default runtime mode', () => {
    const fakeStyle = {
      id: 'qst_theme_styles',
      dataset: {},
      nonce: '',
      textContent: '',
      setAttribute: () => {},
      remove: () => {},
    } as unknown as HTMLStyleElement;
    const getElementById = vi.spyOn(document, 'getElementById').mockReturnValue(fakeStyle);
    try {
      initQstTheme({
        themeList: cloneThemeList(),
        persistTheme: false,
      });
    } finally {
      getElementById.mockRestore();
    }

    expect(fakeStyle.textContent).toContain(
      '@layer qst-ui-normalize, element-plus, qst-ui-system;',
    );
    const { layerBlocks } = parseLayeredCss(fakeStyle.textContent ?? '');
    expect(layerBlocks.get('qst-ui-normalize')?.toString()).toContain('.clearfix::after');
    expect(layerBlocks.get('qst-ui-system')?.toString()).toContain('.el-button');
  });

  it('preserves a host-owned style element with the default id when starting in static mode', () => {
    const hostStyle = document.createElement('style');
    hostStyle.id = 'qst_theme_styles';
    hostStyle.textContent = '/* host-owned */';
    document.head.appendChild(hostStyle);

    initQstTheme({
      themeList: cloneThemeList(),
      styleMode: 'static',
      cssLayer: false,
      persistTheme: false,
    });

    expect(document.getElementById('qst_theme_styles')).toBe(hostStyle);
  });

  it('adds qst-theme next to the selected theme class and switches without losing it', () => {
    const target = document.getElementById('app') as HTMLElement;
    initQstTheme({
      themeList: cloneThemeList(),
      targetEl: target,
      styleMode: 'static',
      cssLayer: false,
      persistTheme: false,
      initialThemeName: 'uplus',
    });

    expect(target.classList.contains(THEME_BASE_CLASS)).toBe(true);
    expect(target.classList.contains('uplus')).toBe(true);
    expect(setThemeClassByName('purple')).toBe(true);
    expect(target.classList.contains(THEME_BASE_CLASS)).toBe(true);
    expect(target.classList.contains('purple')).toBe(true);
    expect(target.classList.contains('uplus')).toBe(false);
  });

  it('skips initial full style injection in static mode and supports pre-painted theme classes', () => {
    const target = document.getElementById('app') as HTMLElement;
    initQstTheme({
      themeList: cloneThemeList(),
      targetEl: target,
      styleMode: 'static',
      cssLayer: false,
      persistTheme: false,
    });

    expect(document.querySelectorAll('style')).toHaveLength(0);
    expect(target.classList.contains(THEME_BASE_CLASS)).toBe(true);
    expect(target.classList.contains('athena')).toBe(true);

    document.documentElement.className = 'uplus qst-theme';
    initQstTheme({
      themeList: cloneThemeList(),
      styleMode: 'static',
      cssLayer: false,
      persistTheme: false,
    });
    expect(currentThemeOption.currentThemeName).toBe('uplus');
  });

  it('keeps theme-name persistence and disables auto reset by default in static mode', () => {
    localStorage.setItem('qst-ui-system:theme', 'purple');
    initQstTheme({
      themeList: cloneThemeList(),
      styleMode: 'static',
      cssLayer: false,
    });

    expect(currentThemeOption.currentThemeName).toBe('purple');
    expect(currentThemeOption.autoResetStyleInjection).toBe(false);
    expect(document.documentElement.classList.contains('purple')).toBe(true);
  });

  it('keeps runtime compatibility, applies nonce, and only injects variables in static mode', () => {
    const target = document.getElementById('app') as HTMLElement;
    initQstTheme({
      themeList: cloneThemeList(),
      targetEl: target,
      styleMode: 'runtime',
      cssLayer: false,
      persistTheme: false,
      styleNonce: 'nonce-runtime',
    });

    const runtimeStyle = document.querySelector('style#qst_theme_styles') as HTMLStyleElement;
    expect(runtimeStyle).toBeTruthy();
    expect(runtimeStyle.nonce).toBe('nonce-runtime');
    expect(runtimeStyle.getAttribute('nonce')).toBe('nonce-runtime');
    expect(runtimeStyle.textContent).toContain('.el-button');
    expect(runtimeStyle.textContent).toContain('--el-color-primary');

    initQstTheme({
      themeList: cloneThemeList(),
      targetEl: target,
      styleMode: 'static',
      cssLayer: false,
      persistTheme: false,
    });
    expect(document.querySelector('style#qst_theme_styles')).toBeNull();

    injectThemeStyle({ themeList: cloneThemeList() });
    const variableStyle = document.querySelector('style#qst_theme_styles') as HTMLStyleElement;
    expect(variableStyle.textContent).not.toContain('.el-button');
    expect(variableStyle.textContent).not.toContain('html,body');
    expect(variableStyle.textContent).toContain('--el-color-primary');

    updateThemeColor('athena', DayNightModeEnum.light, { primary: '#123456' });
    expect(variableStyle.textContent).toContain('#123456');
  });

  it('does not repeat normalize in static variable-only injection', () => {
    initQstTheme({
      themeList: cloneThemeList(),
      styleMode: 'static',
      persistTheme: false,
    });

    const fakeStyle = {
      id: 'qst_theme_styles',
      dataset: {},
      nonce: '',
      textContent: '',
      setAttribute: () => {},
      remove: () => {},
    } as unknown as HTMLStyleElement;
    const getElementById = vi.spyOn(document, 'getElementById').mockReturnValue(fakeStyle);
    try {
      injectThemeStyle({ themeList: cloneThemeList() });
    } finally {
      getElementById.mockRestore();
    }

    expect(fakeStyle.textContent).toContain('@layer element-plus, qst-ui-system;');
    expect(fakeStyle.textContent).not.toContain('qst-ui-normalize');
    expect(fakeStyle.textContent).not.toContain('.el-button');
    expect(fakeStyle.textContent).toContain('--el-color-primary');
  });

  it('exposes a node-safe generator entry and a virtual css vite plugin', () => {
    const parts = generatorGenerateThemeCss({
      themeList: generatorDefaultThemeList,
      cssLayer: false,
    });
    expect(parts.css).toContain('--el-color-primary');
    expect(generatorDefineTheme({ name: 'generator-theme' }).name).toBe('generator-theme');

    const plugin = qstUiThemeCss({ themeList: generatorDefaultThemeList, cssLayer: false });
    expect(plugin.name).toBe('qst-ui-theme-css');
    const resolved = plugin.resolveId?.(QST_UI_THEME_VIRTUAL_MODULE_ID);
    expect(resolved).toBeTruthy();
    const loaded = resolved ? plugin.load?.(resolved) : null;
    expect(loaded).toContain('--el-color-primary');
    expect(loaded).not.toContain('@layer');

    const layeredPlugin = qstUiThemeCss({ themeList: generatorDefaultThemeList });
    const layeredResolved = layeredPlugin.resolveId?.(QST_UI_THEME_VIRTUAL_MODULE_ID);
    const layeredLoaded = layeredResolved ? layeredPlugin.load?.(layeredResolved) : null;
    expect(layeredLoaded).toContain('@layer qst-ui-normalize, element-plus, qst-ui-system;');
    expect(layeredLoaded).toContain('@layer qst-ui-normalize {');
    expect(layeredLoaded).toContain('@layer qst-ui-system {');
  });

  it('generates static css through the CLI with a host theme config', () => {
    const dir = mkdtempSync(join(tmpdir(), 'qst-theme-cli-'));
    try {
      const configPath = join(dir, 'theme.json');
      const outPath = join(dir, 'nested', 'theme.css');
      writeFileSync(configPath, JSON.stringify(defaultThemeList), 'utf8');
      execFileSync(
        process.execPath,
        [cliPath, '--config', configPath, '--out', outPath, '--css-layer', 'false'],
        {
          encoding: 'utf8',
        },
      );
      const css = readFileSync(outPath, 'utf8');
      expect(css).toContain('--el-color-primary');
      expect(css).not.toContain('@layer');

      const layeredOutPath = join(dir, 'nested', 'theme-layered.css');
      execFileSync(process.execPath, [cliPath, '--config', configPath, '--out', layeredOutPath], {
        encoding: 'utf8',
      });
      const layeredCss = readFileSync(layeredOutPath, 'utf8');
      expect(layeredCss).toContain('@layer qst-ui-normalize, element-plus, qst-ui-system;');
      expect(layeredCss).toContain('@layer qst-ui-normalize {');
      expect(layeredCss).toContain('@layer qst-ui-system {');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('emits preflight css through the UnoCSS generator', async () => {
    const uno = await createGenerator({
      presets: [qstUiPreset({ themeList: cloneThemeList(), cssLayer: 'qst-ui-system' })],
    });
    const { css } = await uno.generate('text-primary', { preflights: true });
    expect(css).toContain('@layer qst-ui-normalize, element-plus, qst-ui-system;');
    expect(css).toContain('@layer qst-ui-normalize {');
    expect(css).toContain('color:var(--el-color-primary)');
  });

  it('builds an uno preset with theme mapping and preflight css', () => {
    const preset = qstUiPreset({
      themeList: cloneThemeList(),
      cssLayer: false,
      extraColorConfig: { brand: '' },
    });
    expect(preset.name).toBe('qst-ui-system');
    expect(preset.rules?.length).toBeGreaterThan(0);
    expect(preset.theme.colors.primary.DEFAULT).toBe('var(--el-color-primary)');
    expect(preset.theme.colors.extra.brand).toBe('var(--el-extra-color-brand)');
    expect(preset.preflights[0]?.getCSS({ theme: preset.theme, generator: {} as never })).toContain(
      '--el-color-primary',
    );
    expect(generateUnocssTheme('--el').colors.theme).toBe('var(--el-color-primary)');
  });
});
