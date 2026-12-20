import { defaultThemeList } from './defaultThemeList';
import {
  DEFAULT_CSS_LAYER,
  THEME_BASE_CLASS,
  generateThemeStyles,
  generateThemeVariableStyles,
  wrapThemeStyles,
} from './utils';
import { DayNightModeEnum, ThemeCategory, cssVarCodex } from './types';
import type { ThemeConfig, ThemeOption, ThemeTargetElement, UITheme } from './types';
import { assertValidThemeConfig, assertValidThemeOption, assertValidThemeName } from './validation';

const DEFAULT_STYLE_TAG_ID = 'qst_theme_styles';
const DEFAULT_THEME_STORAGE_KEY = 'qst-ui-system:theme';

const cloneThemeConfig = (config: ThemeConfig): ThemeConfig => ({
  [ThemeCategory.Color]: { ...config[ThemeCategory.Color] },
  [ThemeCategory.TextColor]: { ...config[ThemeCategory.TextColor] },
  [ThemeCategory.BgColor]: { ...config[ThemeCategory.BgColor] },
  [ThemeCategory.BorderColor]: { ...config[ThemeCategory.BorderColor] },
  [ThemeCategory.FillColor]: { ...config[ThemeCategory.FillColor] },
  [ThemeCategory.ExtraColor]: { ...config[ThemeCategory.ExtraColor] },
  [ThemeCategory.BorderRadius]: { ...config[ThemeCategory.BorderRadius] },
  [ThemeCategory.Spacing]: { ...config[ThemeCategory.Spacing] },
  [ThemeCategory.FontSize]: { ...config[ThemeCategory.FontSize] },
  [ThemeCategory.ComponentSize]: { ...config[ThemeCategory.ComponentSize] },
});

const cloneTheme = (theme: UITheme): UITheme => ({
  name: theme.name,
  config: {
    [DayNightModeEnum.light]: cloneThemeConfig(theme.config[DayNightModeEnum.light]),
    [DayNightModeEnum.dark]: cloneThemeConfig(theme.config[DayNightModeEnum.dark]),
  },
});

const cloneThemeList = (themeList: readonly UITheme[]): UITheme[] => themeList.map(cloneTheme);

const defaultThemeOption: ThemeOption = {
  namespace: '--el',
  themeList: defaultThemeList,
  cssReset: true,
  uiLibs: 'element-plus',
  styleTagId: DEFAULT_STYLE_TAG_ID,
  cssLayer: DEFAULT_CSS_LAYER,
  persistTheme: true,
  themeStorageKey: DEFAULT_THEME_STORAGE_KEY,
  styleMode: 'runtime',
};

/** 当前生效的主题列表；运行时使用内部副本，避免污染调用方主题对象 */
export const currentThemeList: UITheme[] = [];

/** 当前生效的主题选项 */
export const currentThemeOption: ThemeOption = {
  ...defaultThemeOption,
  themeList: cloneThemeList(defaultThemeList),
};

let styleInjectionObserver: MutationObserver | null = null;
let hasInitializedTheme = false;

const assignDefinedOption = (target: ThemeOption, source?: ThemeOption) => {
  if (!source) return;
  (Object.keys(source) as Array<keyof ThemeOption>).forEach((key) => {
    const value = source[key];
    if (value !== undefined) {
      (target as Record<string, unknown>)[key] = value;
    }
  });
};

const resolveAutoResetStyleInjection = (option: ThemeOption) => {
  if (option.autoResetStyleInjection !== undefined) {
    return option.autoResetStyleInjection;
  }
  if (option.styleMode === 'static') {
    return false;
  }
  const cssLayer = option.cssLayer === undefined ? DEFAULT_CSS_LAYER : option.cssLayer;
  return cssLayer === false;
};

const replaceCurrentThemeOption = (nextOption: ThemeOption) => {
  (Object.keys(currentThemeOption) as Array<keyof ThemeOption>).forEach((key) => {
    delete currentThemeOption[key];
  });
  assignDefinedOption(currentThemeOption, nextOption);
};

const getHeadElement = (): HTMLHeadElement | undefined => document.head || document.getElementsByTagName('head')[0];

const getThemeStyleElement = () => {
  const styleTagId = currentThemeOption.styleTagId ?? DEFAULT_STYLE_TAG_ID;
  const existingEl = document.getElementById(styleTagId);
  if (existingEl && existingEl.tagName && existingEl.tagName.toLowerCase() !== 'style') {
    throw new TypeError(`Cannot inject theme styles: element with id "${styleTagId}" is not a <style> element.`);
  }
  let styleEl = existingEl as HTMLStyleElement | null;
  if (!styleEl) {
    const headEl = getHeadElement();
    if (!headEl) {
      throw new Error('Cannot inject theme styles: document head is unavailable.');
    }
    styleEl = document.createElement('style');
    styleEl.id = styleTagId;
    headEl.appendChild(styleEl);
  }
  styleEl.dataset.qstThemeRuntime = 'true';
  if (currentThemeOption.styleNonce) {
    styleEl.setAttribute('nonce', currentThemeOption.styleNonce);
    styleEl.nonce = currentThemeOption.styleNonce;
  }
  return styleEl;
};

const syncCurrentThemeList = () => {
  currentThemeList.length = 0;
  currentThemeList.push(...(currentThemeOption.themeList ?? []));
};

const resolveThemeStorage = (option: ThemeOption) => {
  if (option.persistTheme === false) return null;
  if (option.themeStorage) return option.themeStorage;
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
};

const readPersistedThemeName = (option: ThemeOption) => {
  const storage = resolveThemeStorage(option);
  if (!storage) return null;
  try {
    const rawValue = storage.getItem(option.themeStorageKey ?? DEFAULT_THEME_STORAGE_KEY);
    if (!rawValue) return null;
    const value = rawValue.trim();
    if (!value) return null;
    if (value.startsWith('{') || value.startsWith('"')) {
      const parsed = JSON.parse(value) as unknown;
      if (typeof parsed === 'string') return parsed;
      if (parsed && typeof parsed === 'object') {
        const record = parsed as Record<string, unknown>;
        if (typeof record.themeName === 'string') return record.themeName;
        if (typeof record.name === 'string') return record.name;
      }
      return null;
    }
    return value;
  } catch {
    return null;
  }
};

const persistThemeName = (themeName: string, option: ThemeOption) => {
  const storage = resolveThemeStorage(option);
  if (!storage) return;
  try {
    storage.setItem(option.themeStorageKey ?? DEFAULT_THEME_STORAGE_KEY, themeName);
  } catch {
    // Storage can be unavailable in private or restricted contexts.
  }
};

const resolveTargetElements = (option: ThemeOption): ThemeTargetElement[] => {
  if (Array.isArray(option.targetEl)) return option.targetEl;
  if (option.targetEl) return [option.targetEl];
  if (typeof document === 'undefined') return [];
  return [document.documentElement];
};

const resolveExistingThemeName = (option: ThemeOption) => {
  const targets = resolveTargetElements(option);
  for (const target of targets) {
    const matched = currentThemeList.find((theme) => target.classList.contains(theme.name));
    if (matched) return matched.name;
  }
  return null;
};

const resolveInitialThemeName = (option: ThemeOption, persistedThemeName: string | null) => {
  const validNames = new Set(currentThemeList.map((theme) => theme.name));
  if (persistedThemeName && validNames.has(persistedThemeName)) {
    return persistedThemeName;
  }
  if (option.initialThemeName && validNames.has(option.initialThemeName)) {
    return option.initialThemeName;
  }
  const existingThemeName = resolveExistingThemeName(option);
  if (existingThemeName) {
    return existingThemeName;
  }
  const initialTheme =
    typeof option.initialThemeIndex === 'number' ? currentThemeList[option.initialThemeIndex] : undefined;
  if (initialTheme) return initialTheme.name;
  return currentThemeList[0]?.name ?? null;
};

const disconnectAutoStyleInjection = () => {
  if (styleInjectionObserver) {
    styleInjectionObserver.disconnect();
    styleInjectionObserver = null;
  }
};

const removePreviousStyleElement = (previousStyleTagId: string | undefined) => {
  if (!previousStyleTagId || typeof document === 'undefined') return;
  const previousStyleEl = document.getElementById(previousStyleTagId);
  if (!previousStyleEl) return;
  const nextStyleTagId = currentThemeOption.styleTagId ?? DEFAULT_STYLE_TAG_ID;
  const styleTagChanged = previousStyleTagId !== nextStyleTagId;
  const switchingToStatic =
    currentThemeOption.styleMode === 'static' && previousStyleEl.dataset.qstThemeRuntime === 'true';
  if (previousStyleEl.dataset.qstThemeRuntime === 'true' && (styleTagChanged || switchingToStatic)) {
    previousStyleEl.remove();
  }
};

/**
 * 初始化 QstUI：准备选项、注入样式并设置初始主题。
 *
 * static 模式不创建初始全量 `<style>`，仅同步主题列表和主题 class。
 *
 * @param option UI 主题选项
 */
export const initQstTheme = (option?: ThemeOption) => {
  const previousStyleTagId = currentThemeOption.styleTagId;
  const previousTargets = hasInitializedTheme ? resolveTargetElements(currentThemeOption) : [];
  const previousThemeNames = new Set<string>();
  if (hasInitializedTheme) {
    for (const theme of currentThemeList) previousThemeNames.add(theme.name);
    if (currentThemeOption.currentThemeName) {
      previousThemeNames.add(currentThemeOption.currentThemeName);
    }
  }

  const nextOption: ThemeOption = {
    ...defaultThemeOption,
    themeList: cloneThemeList(defaultThemeList),
  };
  assignDefinedOption(nextOption, option);
  if (option?.themeList !== undefined) {
    nextOption.themeList = cloneThemeList(option.themeList);
  }
  nextOption.autoResetStyleInjection = resolveAutoResetStyleInjection(nextOption);
  assertValidThemeOption(nextOption);

  replaceCurrentThemeOption(nextOption);

  removePreviousStyleElement(previousStyleTagId);

  if (currentThemeOption.styleMode === 'static') {
    syncCurrentThemeList();
  } else {
    injectThemeStyle();
  }

  const persistedThemeName = readPersistedThemeName(currentThemeOption);
  const initialThemeName = resolveInitialThemeName(currentThemeOption, persistedThemeName);
  for (const target of previousTargets) {
    for (const themeName of previousThemeNames) {
      if (themeName !== initialThemeName && target.classList.contains(themeName)) {
        target.classList.remove(themeName);
      }
    }
  }
  if (initialThemeName) {
    setThemeClassByName(initialThemeName);
  }

  if (currentThemeOption.autoResetStyleInjection) {
    autoStyleInjection();
  } else {
    disconnectAutoStyleInjection();
  }
  hasInitializedTheme = true;
};

/**
 * 为保持样式覆盖，重新将注入<head>的样式移动到最后。比如使用动态加载组件功能时，
 * 每次切换页面都会在head内新增部分样式，此时需要重新将主题样式移动到最后，来保证主题样式的覆盖作用
 */
export const resetThemeStyleInjection = () => {
  if (typeof document === 'undefined') return;
  const head = getHeadElement();
  const styleTagId = currentThemeOption.styleTagId ?? DEFAULT_STYLE_TAG_ID;
  const themeEl = document.getElementById(styleTagId);
  if (!head || !themeEl) return;
  const lastEl = head.lastElementChild;
  if (!lastEl || lastEl === themeEl) return;
  if (themeEl.parentNode === head) {
    head.removeChild(themeEl);
  }
  head.appendChild(themeEl);
};

/**
 * 自动重置样式注入功能：监控<head>新增的<style>或<link rel="stylesheet">样式，
 * 自动将主题样式重置到最底部，作为未使用CSS layer时的兼容兜底
 */
export const autoStyleInjection = () => {
  disconnectAutoStyleInjection();
  if (typeof document === 'undefined' || typeof MutationObserver === 'undefined' || !document.head) return;

  const headEl = document.head;
  const styleTagId = currentThemeOption.styleTagId ?? DEFAULT_STYLE_TAG_ID;
  styleInjectionObserver = new MutationObserver((mutationsList) => {
    let needReinject = false;
    for (const mutation of mutationsList) {
      if (mutation.type !== 'childList') continue;
      mutation.addedNodes.forEach((node) => {
        if (node.nodeType !== Node.ELEMENT_NODE) return;
        const nodeEl = node as HTMLElement;
        if (nodeEl.id === styleTagId) return;
        if (nodeEl.tagName.toLowerCase() === 'style') {
          needReinject = true;
        } else if (nodeEl.tagName.toLowerCase() === 'link') {
          const rel = (nodeEl as HTMLLinkElement).rel;
          if (rel && rel.toLowerCase().split(/\s+/).includes('stylesheet')) {
            needReinject = true;
          }
        }
      });
    }
    if (needReinject) {
      resetThemeStyleInjection();
    }
  });
  styleInjectionObserver.observe(headEl, { childList: true });
};

/**
 * 生成主题样式并写入 `<head>` 中的 style 标签。
 *
 * static 模式只注入主题变量覆盖；runtime 模式注入完整主题样式。
 *
 * @param option UI 主题选项更新
 */
export const injectThemeStyle = (option?: ThemeOption) => {
  const nextOption: ThemeOption = { ...currentThemeOption };
  if (option) {
    assignDefinedOption(nextOption, option);
    if (option.themeList !== undefined) {
      nextOption.themeList = cloneThemeList(option.themeList);
    }
  }
  assertValidThemeOption(nextOption);
  replaceCurrentThemeOption(nextOption);
  syncCurrentThemeList();

  const styleEl = getThemeStyleElement();
  if (currentThemeOption.styleMode === 'static') {
    styleEl.textContent = wrapThemeStyles(generateThemeVariableStyles(currentThemeOption), currentThemeOption.cssLayer);
  } else {
    styleEl.textContent = generateThemeStyles(currentThemeOption);
  }
  if (currentThemeOption && typeof currentThemeOption.onStylesSet === 'function') {
    currentThemeOption.onStylesSet();
  }
};

/**
 * 更新主题色，并重新注入样式
 * @param themeName 主题名称
 * @param mode 模式 light / dark
 * @param color 可更新的主题色 token；未传字段保持原值
 */
export const updateThemeColor = (
  themeName: string,
  mode: DayNightModeEnum,
  color: Partial<Record<(typeof cssVarCodex)['color'][number], string>>
) => {
  assertValidThemeConfig({ [ThemeCategory.Color]: color }, 'color');
  const theme = currentThemeList.find((item) => item.name === themeName);
  if (theme && theme.config[mode]) {
    Object.assign(theme.config[mode].color, color);
  }
  injectThemeStyle();
};

const applyThemeClass = (themeName: string, targetEl: ThemeTargetElement) => {
  const classNames = new Set(currentThemeList.map((theme) => theme.name));
  if (currentThemeOption.currentThemeName) {
    classNames.add(currentThemeOption.currentThemeName);
  }
  classNames.forEach((name) => {
    // delete previous theme classes, including a theme removed from the list
    if (name !== themeName && targetEl.classList.contains(name)) {
      targetEl.classList.remove(name);
    }
  });
  if (!targetEl.classList.contains(THEME_BASE_CLASS)) {
    targetEl.classList.add(THEME_BASE_CLASS);
  }
  // add target theme class to target element
  if (!targetEl.classList.contains(themeName)) {
    targetEl.classList.add(themeName);
  }
};

/**
 * 根据传入的主题名称切换主题。
 *
 * @param themeName 主题名称
 * @param targetEl 可选，指定目标元素，默认使用ThemeOption.targetEl或html
 * @returns 设置成功返回 true，否则返回 false
 */
export const setThemeClassByName = (themeName: string, targetEl?: ThemeTargetElement) => {
  assertValidThemeName(themeName);
  const themeIndex = currentThemeList.findIndex((theme) => theme.name === themeName);
  if (themeIndex === -1) return false;

  const targets = targetEl ? [targetEl] : resolveTargetElements(currentThemeOption);
  targets.forEach((el) => applyThemeClass(themeName, el));

  currentThemeOption.currentThemeName = themeName;
  currentThemeOption.currentThemeIndex = themeIndex;
  persistThemeName(themeName, currentThemeOption);
  return true;
};

/**
 * 根据传入的主题序号切换主题（兼容旧 API，持久化仍按名称进行）。
 *
 * @deprecated 请使用 setThemeClassByName
 * @param themeIndex 主题列表中的序号
 */
export const setThemeClassByIndex = (themeIndex: number, targetEl?: ThemeTargetElement) => {
  if (!Number.isInteger(themeIndex) || themeIndex < 0 || themeIndex >= currentThemeList.length) return;
  const themeName = currentThemeList[themeIndex]?.name;
  if (!themeName) return;
  setThemeClassByName(themeName, targetEl);
};

/**
 * 给指定 DOM 元素切换日/夜模式样式。
 *
 * @param mode 要切换到的模式
 * @param targetEl 目标 DOM 元素，通常不传默认为 html 元素，即给整个页面切换模式
 */
export const toggleDayNightMode = (mode: DayNightModeEnum, targetEl?: ThemeTargetElement) => {
  const applyMode = (el: ThemeTargetElement) => {
    if (mode === DayNightModeEnum.dark && !el.classList.contains(DayNightModeEnum.dark)) {
      el.classList.add(DayNightModeEnum.dark);
    } else if (mode === DayNightModeEnum.light && el.classList.contains(DayNightModeEnum.dark)) {
      el.classList.remove(DayNightModeEnum.dark);
    }
  };

  if (targetEl) {
    applyMode(targetEl);
  } else {
    resolveTargetElements(currentThemeOption).forEach(applyMode);
  }
};
