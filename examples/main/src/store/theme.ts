import { defineStore } from 'pinia';
import type { UITheme } from '@itshixun/qst-ui-system';
import { setThemeVariables } from '@/utils/theme/themeManager';
import {
  defaultThemeList,
  setThemeClassByName,
  currentThemeList,
  currentThemeOption,
  initQstTheme,
} from '@itshixun/qst-ui-system';
import { ElMessageBox } from 'element-plus';
import { cloneDeep } from 'lodash-es';

interface ThemeState {
  themeList: UITheme[];
  currentThemeName: string;
}

const LSThemeKey = 'qst-theme';

export const useThemeStore = defineStore('persist', {
  state: (): ThemeState => {
    const targetEl = document.documentElement;
    let storedThemeList: UITheme[] | undefined;
    const storedThemeData = localStorage.getItem(LSThemeKey);
    if (storedThemeData) {
      try {
        const themeData = JSON.parse(storedThemeData) as Partial<ThemeState>;
        if (Array.isArray(themeData.themeList) && themeData.themeList.length > 0) {
          storedThemeList = themeData.themeList;
        }
      } catch {
        storedThemeList = undefined;
      }
    }
    initQstTheme({
      themeList: storedThemeList ?? defaultThemeList,
      targetEl,
      styleMode: 'static',
    });
    if (storedThemeList) {
      // 持久化主题可能包含运行时编辑/新增的参数，使用变量覆盖层补齐。
      setThemeVariables(storedThemeList);
    }

    return {
      themeList: cloneDeep(currentThemeList),
      currentThemeName: currentThemeOption.currentThemeName ?? currentThemeList[0]?.name ?? '',
    };
  },
  persist: {
    enabled: true,
    strategies: [
      {
        key: LSThemeKey,
        storage: localStorage,
      },
    ],
  },
  getters: {
    // 当前主题
    currentThemeData: (state) => {
      return (
        state.themeList.find((theme) => theme.name === state.currentThemeName) ??
        currentThemeList[0]
      );
    },
  },
  actions: {
    setThemeList(themes: UITheme[], toggle?: boolean) {
      this.themeList = themes;
      setThemeVariables(themes);
      const nextThemeName = toggle
        ? themes[themes.length - 1]?.name
        : themes.find((theme) => theme.name === this.currentThemeName)?.name ?? themes[0]?.name;
      if (nextThemeName) {
        this.setCurrentThemeName(nextThemeName);
      }
    },
    deleteThemeByIndex(themeIndex: number) {
      const themeName = this.themeList[themeIndex]?.name
        ? this.themeList[themeIndex].name
        : `THEME${themeIndex}`;
      ElMessageBox.confirm(`确定要删除主题：${themeName}？`, '提示', {
        confirmButtonText: '确定',
        cancelButtonClass: '取消',
        icon: '',
      })
        .then(() => {
          if (themeIndex > 0 && themeIndex < this.themeList.length) {
            this.themeList.splice(themeIndex, 1);
            setThemeVariables(this.themeList);
            const nextThemeName =
              this.themeList.find((theme) => theme.name === this.currentThemeName)?.name ??
              this.themeList[0]?.name;
            if (nextThemeName) {
              this.setCurrentThemeName(nextThemeName);
            }
          }
        })
        .catch(() => null);
    },
    resetThemeList() {
      this.setThemeList(cloneDeep(defaultThemeList));
      const firstThemeName = this.themeList[0]?.name;
      if (firstThemeName) {
        this.setCurrentThemeName(firstThemeName);
      }
    },
    resetTheme(themeIndex: number) {
      if (themeIndex < 3) {
        const themeName = this.themeList[themeIndex].name
          ? this.themeList[themeIndex].name
          : `THEME${themeIndex}`;
        ElMessageBox.confirm(`确定要重置主题：${themeName}到初始状态？`, '提示', {
          confirmButtonText: '确定',
          cancelButtonClass: '取消',
          icon: '',
        })
          .then(() => {
            this.themeList[themeIndex] = cloneDeep(defaultThemeList[themeIndex]);
            setThemeVariables(this.themeList);
          })
          .catch(() => null);
      }
    },
    setCurrentThemeName(themeName: string) {
      if (setThemeClassByName(themeName)) {
        this.currentThemeName = themeName;
      }
    },
  },
});
