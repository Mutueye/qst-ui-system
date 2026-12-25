import { watch, ref, nextTick, onMounted, onBeforeUnmount, computed } from 'vue';
import { storeToRefs } from 'pinia';
import { GlobalEventBus } from '@/EventBus';
import { cssVarPrepend, getThemeCssVarMap } from '@/utils/theme/themeManager';
import { ThemeCategory, cssVarCodex, currentThemeOption } from '@itshixun/qst-ui-system';
import { useToggleDayNight } from '@/componsables/useToggleDayNight';
import { useThemeStore } from '@/store/theme';
import { useThemeMode } from './useThemeMode';

export const useThemeConfigList = (configKey: ThemeCategory) => {
  const { dayNightMode } = useToggleDayNight();
  const themeStore = useThemeStore();
  const { currentThemeData, currentThemeName } = storeToRefs(themeStore);
  const injectedMode = useThemeMode();
  const activeMode = computed(() => injectedMode?.value ?? dayNightMode.value);

  // 主题类名挂载在 initQstTheme 传入的 targetEl 上（demo 中为 document.documentElement），
  // 从实际挂载主题类的元素读取，确保与夜间模式类使用同一目标。
  const getThemeTargetEl = () => {
    const targetEl = currentThemeOption.targetEl;
    const el = Array.isArray(targetEl) ? targetEl[0] : targetEl;
    return (el as HTMLElement) || document.documentElement;
  };

  const configData = computed(
    () =>
      (currentThemeData.value?.config[activeMode.value][configKey] ?? {}) as Record<string, string>,
  );
  const cssVarMap = computed(() =>
    currentThemeData.value ? getThemeCssVarMap(currentThemeData.value, activeMode.value) : {},
  );

  const getConfigKeys = (): readonly string[] => {
    if (configKey === ThemeCategory.ExtraColor) {
      return Object.keys(configData.value);
    }
    return cssVarCodex[configKey] as readonly string[];
  };

  const getConfigDataList = () => {
    const colorDataList: { cssVar: string; type: string; val: string }[] = [];
    const targetEl = getThemeTargetEl();
    getConfigKeys().forEach((type) => {
      let cssVar = `${cssVarPrepend}-${configKey}-${type}`;
      if (cssVar.includes('-DEFAULT')) cssVar = `${cssVarPrepend}-${configKey}`;
      colorDataList.push({
        type,
        cssVar,
        val:
          configData.value[type] ||
          cssVarMap.value[cssVar] ||
          getComputedStyle(targetEl).getPropertyValue(cssVar).trim(),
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

  watch([activeMode, currentThemeName], () => {
    void nextTick(refreshConfigList);
  });

  return { configList };
};
