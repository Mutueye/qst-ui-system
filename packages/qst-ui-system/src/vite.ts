import { generateThemeCss } from './theme/utils';
import type { ThemeOption, UITheme } from './theme/types';

export const QST_UI_THEME_VIRTUAL_MODULE_ID = 'virtual:qst-theme.css';

/** 生成静态主题 CSS 的 Vite 插件通用选项 */
export type QstUiThemeCssGeneratorOptions = Pick<ThemeOption, 'namespace' | 'cssReset' | 'uiLibs' | 'cssLayer'> & {
  themeList: UITheme[];
};

/** `qstUiThemeCss` Vite 插件选项 */
export interface QstUiThemeCssPluginOptions extends QstUiThemeCssGeneratorOptions {
  /** 虚拟 CSS 模块 id，默认 virtual:qst-theme.css */
  virtualModuleId?: string;
}

/** Vite 插件所需的最小结构，避免将 Vite 类型带入公共声明 */
export interface QstUiVitePlugin {
  name: string;
  enforce?: 'pre' | 'post';
  resolveId?: (id: string) => string | null;
  load?: (id: string) => string | null;
}

/** 创建输出静态主题 CSS 的 Vite 虚拟模块插件 */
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
        ...(options.namespace !== undefined ? { namespace: options.namespace } : {}),
        ...(options.cssReset !== undefined ? { cssReset: options.cssReset } : {}),
        ...(options.uiLibs !== undefined ? { uiLibs: options.uiLibs } : {}),
        ...(options.cssLayer !== undefined ? { cssLayer: options.cssLayer } : {}),
      }).css;
    },
  };
};
