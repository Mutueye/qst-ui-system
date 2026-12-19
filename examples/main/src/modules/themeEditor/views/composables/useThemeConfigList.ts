import { watch, ref, nextTick, onMounted, onBeforeUnmount } from 'vue';
import { storeToRefs } from 'pinia';
import { GlobalEventBus } from '@/EventBus';
import { cssVarPrepend } from '@/utils/theme/themeManager';
import { ThemeCategory, cssVarCodex, currentThemeOption } from '@itshixun/qst-ui-system';
import { useToggleDayNight } from '@/componsables/useToggleDayNight';
import { useThemeStore } from '@/store/theme';

export const useThemeConfigList = (configKey: ThemeCategory) => {
  const { isDark, dayNightMode } = useToggleDayNight();
  const themeStore = useThemeStore();
  const { currentThemeData, currentThemeName } = storeToRefs(themeStore);

  // 主题类名挂载在 initQstTheme 传入的 targetEl 上（demo 中为 document.documentElement），
  // 从实际挂载主题类的元素读取，确保与夜间模式类使用同一目标。
  const getThemeTargetEl = () => {
    const targetEl = currentThemeOption.targetEl;
    const el = Array.isArray(targetEl) ? targetEl[0] : targetEl;
    return (el as HTMLElement) || document.documentElement;
  };

  const getConfigKeys = (): readonly string[] => {
    if (configKey === ThemeCategory.ExtraColor) {
      return Object.keys(currentThemeData.value?.config[dayNightMode.value][configKey] ?? {});
    }
    return cssVarCodex[configKey] as readonly string[];
  };

  const getConfigDataList = () => {
    const colorDataList: { cssVar: string; type: string; val: string }[] = [];
    const targetEl = getThemeTargetEl();
    const extraColorConfig =
      configKey === ThemeCategory.ExtraColor
        ? currentThemeData.value?.config[dayNightMode.value][configKey]
        : undefined;
    getConfigKeys().forEach((type) => {
      let cssVar = `${cssVarPrepend}-${configKey}-${type}`;
      if (cssVar.includes('-DEFAULT')) cssVar = `${cssVarPrepend}-${configKey}`;
      colorDataList.push({
        type,
        cssVar,
        val: extraColorConfig?.[type] || getComputedStyle(targetEl).getPropertyValue(cssVar).trim(),
      });
    });
    return colorDataList;
  };

  const configList = ref(getConfigDataList());
  const refreshConfigList = () => {
    configList.value = getConfigDataList();
  };

  onMounted(() => {
    GlobalEventBus.on('onSetThemeVariables', refreshConfigList);
  });

  onBeforeUnmount(() => {
    GlobalEventBus.off('onSetThemeVariables', refreshConfigList);
  });

  watch([isDark, currentThemeName], () => {
    void nextTick(refreshConfigList);
  });

  return { configList };
};
