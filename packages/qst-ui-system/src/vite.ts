import { generateThemeCss } from './theme/utils';
import type { ThemeOption, UITheme } from './theme/types';

export const QST_UI_THEME_VIRTUAL_MODULE_ID = 'virtual:qst-theme.css';

export type QstUiThemeCssGeneratorOptions = Pick<ThemeOption, 'namespace' | 'cssReset' | 'uiLibs' | 'cssLayer'> & {
  themeList: UITheme[];
};

export interface QstUiThemeCssPluginOptions extends QstUiThemeCssGeneratorOptions {
  /** 虚拟 CSS 模块 id，默认 virtual:qst-theme.css */
  virtualModuleId?: string;
}

export interface QstUiVitePlugin {
  name: string;
  enforce?: 'pre' | 'post';
  resolveId?: (id: string) => string | null;
  load?: (id: string) => string | null;
}

export const qstUiThemeCss = (options: QstUiThemeCssPluginOptions): QstUiVitePlugin => {
  const virtualModuleId = options.virtualModuleId ?? QST_UI_THEME_VIRTUAL_MODULE_ID;
  const resolvedVirtualModuleId = `\0${virtualModuleId}`;
  return {
    name: 'qst-ui-theme-css',
    enforce: 'pre',
    resolveId(id) {
      return id === virtualModuleId ? resolvedVirtualModuleId : null;
    },
    load(id) {
      if (id !== resolvedVirtualModuleId) return null;
      return generateThemeCss({
        themeList: options.themeList,
        namespace: options.namespace,
        cssReset: options.cssReset,
        uiLibs: options.uiLibs,
        cssLayer: options.cssLayer,
      }).css;
    },
  };
};
