import { defaultThemeList } from './defaultThemeList';
import {
  DEFAULT_CSS_LAYER,
  THEME_BASE_CLASS,
  generateThemeStyles,
  generateThemeVariableStyles,
  wrapThemeStyles,
} from './utils';
import { DayNightModeEnum, ThemeOption, cssVarCodex, UITheme } from './types';

const DEFAULT_STYLE_TAG_ID = 'qst_theme_styles';
const DEFAULT_THEME_STORAGE_KEY = 'qst-ui-system:theme';

const defaultThemeOption: ThemeOption = {
  namespace: '--el',
  themeList: defaultThemeList,
  cssReset: true,
  uiLibs: 'element-plus',
  styleTagId: DEFAULT_STYLE_TAG_ID,
  cssLayer: DEFAULT_CSS_LAYER,
  persistTheme: true,
  themeStorageKey: DEFAULT_THEME_STORAGE_KEY,
  autoResetStyleInjection: false,
  styleMode: 'runtime',
};

export const currentThemeList: UITheme[] = [];
export const currentThemeOption: ThemeOption = {
  ...defaultThemeOption,
  themeList: [...defaultThemeList],
};

let styleInjectionObserver: MutationObserver | null = null;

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

const getHeadElement = () => document.head || document.getElementsByTagName('head')[0];

const getThemeStyleElement = () => {
  const styleTagId = currentThemeOption.styleTagId ?? DEFAULT_STYLE_TAG_ID;
  let styleEl = document.getElementById(styleTagId) as HTMLStyleElement | null;
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = styleTagId;
    getHeadElement().appendChild(styleEl);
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

const resolveTargetElements = (option: ThemeOption): HTMLElement[] => {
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
  if (
    typeof option.initialThemeIndex === 'number' &&
    option.initialThemeIndex >= 0 &&
    option.initialThemeIndex < currentThemeList.length
  ) {
    return currentThemeList[option.initialThemeIndex].name;
  }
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
  if (styleTagChanged || switchingToStatic) {
    previousStyleEl.remove();
  }
};

/**
 * 初始化QstUI：初始化样式，注入样式，设置默认主题
 * @param option {ThemeOption} UI主题选项
 */
export const initQstTheme = (option?: ThemeOption) => {
  const previousStyleTagId = currentThemeOption.styleTagId;
  const nextOption: ThemeOption = {
    ...defaultThemeOption,
    themeList: [...defaultThemeList],
  };
  assignDefinedOption(nextOption, option);
  nextOption.autoResetStyleInjection = resolveAutoResetStyleInjection(nextOption);

  // Reset the module-level option for predictable repeated initialization.
  (Object.keys(currentThemeOption) as Array<keyof ThemeOption>).forEach((key) => {
    delete currentThemeOption[key];
  });
  assignDefinedOption(currentThemeOption, nextOption);

  removePreviousStyleElement(previousStyleTagId);

  if (currentThemeOption.styleMode === 'static') {
    syncCurrentThemeList();
  } else {
    // Reuse an existing style tag and inject theme css var styles.
    getThemeStyleElement();
    injectThemeStyle();
  }

  const persistedThemeName = readPersistedThemeName(currentThemeOption);
  const initialThemeName = resolveInitialThemeName(currentThemeOption, persistedThemeName);
  if (initialThemeName) {
    setThemeClassByName(initialThemeName);
  }

  if (currentThemeOption.autoResetStyleInjection) {
    autoStyleInjection();
  } else {
    disconnectAutoStyleInjection();
  }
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
  styleInjectionObserver = new MutationObserver((mutationsList) => {
    let needReinject = false;
    for (const mutation of mutationsList) {
      if (mutation.type !== 'childList') continue;
      mutation.addedNodes.forEach((node) => {
        if (node.nodeType !== Node.ELEMENT_NODE) return;
        const nodeEl = node as HTMLElement;
        if (nodeEl.id === currentThemeOption.styleTagId) return;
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
 * 在header中插入style标签，生成根据传入的option生成的样式
 * @param option {ThemeOption} UI主题选项
 */
export const injectThemeStyle = (option?: ThemeOption) => {
  if (option) {
    assignDefinedOption(currentThemeOption, option);
  }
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
 * @param color 主题色 Record<"primary" | "success" | "warning" | "danger" | "info", string>
 */
export const updateThemeColor = (
  themeName: string,
  mode: DayNightModeEnum,
  color: Partial<Record<(typeof cssVarCodex)['color'][number], string>>
) => {
  const theme = currentThemeList.find((item) => item.name === themeName);
  if (theme && theme.config[mode]) {
    Object.assign(theme.config[mode].color, color);
  }
  injectThemeStyle();
};

const applyThemeClass = (themeName: string, targetEl: HTMLElement) => {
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
 * 根据传入的主题名称切换主题
 * @param themeName {string} 主题名称
 * @param targetEl {HTMLElement} 可选，指定目标元素，默认使用ThemeOption.targetEl或html
 * @returns boolean 设置成功返回true，否则返回false
 */
export const setThemeClassByName = (themeName: string, targetEl?: HTMLElement) => {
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
 * 根据传入的主题序号切换主题（兼容旧API，持久化仍按名称进行）
 * @deprecated 请使用 setThemeClassByName
 * @param themeIndex {number} 主题列表中的序号
 * @returns void
 */
export const setThemeClassByIndex = (themeIndex: number, targetEl?: HTMLElement) => {
  if (!Number.isInteger(themeIndex) || themeIndex < 0 || themeIndex >= currentThemeList.length) return;
  const themeName = currentThemeList[themeIndex]?.name;
  if (!themeName) return;
  setThemeClassByName(themeName, targetEl);
};

/**
 * 给指定的Dom元素切换日/夜模式样式
 * @param {DayNightModeEnum} mode 要切换到的模式
 * @param {HTMLElement} targetEl 目标dom元素，通常不传默认为html元素，即给整个页面切换模式
 */
export const toggleDayNightMode = (mode: DayNightModeEnum, targetEl?: HTMLElement) => {
  const applyMode = (el: HTMLElement) => {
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
