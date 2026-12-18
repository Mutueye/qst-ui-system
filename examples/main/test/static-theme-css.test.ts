import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createGenerator, presetUno } from 'unocss';
import { beforeEach, describe, expect, it } from 'vitest';
import {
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

describe('static theme css support', () => {
  beforeEach(() => {
    localStorage.clear();
    document.head.innerHTML = '';
    document.body.innerHTML = '<div id="app"></div>';
    document.documentElement.className = '';
  });

  it('splits base and variables css, keeps layer wrapping, and adds the generic selector', () => {
    const option = {
      themeList: cloneThemeList(),
      cssReset: true,
      cssLayer: 'qst-ui-system',
      namespace: '--el',
      uiLibs: 'element-plus' as const,
    };
    const parts = generateThemeCss(option);

    expect(parts.css).toContain('@layer element-plus, qst-ui-system;');
    expect(parts.css).toContain('@layer qst-ui-system {');
    expect(parts.css).toContain(parts.base);
    expect(parts.css).toContain(parts.variables);
    expect(parts.base).toContain('.qst-theme');
    expect(parts.base).toContain('.qst-theme.dark');
    expect(parts.base).not.toContain('.theme-name-placeholder');
    expect(parts.variables.match(/\.athena \{ font-size:/g)).toHaveLength(1);
    expect(generateThemeStyles(option)).toBe(parts.css);
    expect(wrapThemeStyles('raw', false)).toBe('raw');
    expect(generateThemeVariableStyles(option)).toBe(parts.variables);
    expect(generateResetStyles(option)).toBe(parts.base);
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
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('emits preflight css through the UnoCSS generator', async () => {
    const uno = await createGenerator({
      presets: [
        presetUno(),
        qstUiPreset({ themeList: cloneThemeList(), cssLayer: 'qst-ui-system' }),
      ],
    });
    const { css } = await uno.generate('text-primary', { preflights: true });
    expect(css).toContain('@layer element-plus, qst-ui-system;');
    expect(css).toContain('color:var(--el-color-primary)');
  });

  it('builds an uno preset with theme mapping and preflight css', () => {
    const preset = qstUiPreset({
      themeList: cloneThemeList(),
      cssLayer: false,
      extraColorConfig: { brand: '' },
    });
    expect(preset.name).toBe('qst-ui-system');
    expect(preset.theme.colors.primary.DEFAULT).toBe('var(--el-color-primary)');
    expect(preset.theme.colors.extra.brand).toBe('var(--el-extra-color-brand)');
    expect(preset.preflights[0].getCSS()).toContain('--el-color-primary');
    expect(generateUnocssTheme('--el').colors.theme).toBe('var(--el-color-primary)');
  });
});
