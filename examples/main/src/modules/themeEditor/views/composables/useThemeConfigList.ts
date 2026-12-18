import { watch, ref, nextTick, onMounted } from 'vue';
import { GlobalEventBus } from '@/EventBus';
import { cssVarPrepend } from '@/utils/theme/themeManager';
import { ThemeCategory, cssVarCodex, currentThemeOption } from '@itshixun/qst-ui-system';
import { useToggleDayNight } from '@/componsables/useToggleDayNight';

export const useThemeConfigList = (configKey: ThemeCategory) => {
  const { isDark } = useToggleDayNight();

  // 主题类名挂载在 initQstTheme 传入的 targetEl 上（demo 中为 document.body），
  // 从 document.documentElement 读取取不到值，须从实际挂载主题类的元素读取
  const getThemeTargetEl = () => {
    const targetEl = currentThemeOption.targetEl;
    const el = Array.isArray(targetEl) ? targetEl[0] : targetEl;
    return (el as HTMLElement) || document.documentElement;
  };

  const getConfigDataList = () => {
    const colorDataList: { cssVar: string; type: string; val: string }[] = [];
    const targetEl = getThemeTargetEl();
    cssVarCodex[configKey].forEach((type) => {
      let cssVar = `${cssVarPrepend}-${configKey}-${type}`;
      if (cssVar.includes('-DEFAULT')) cssVar = `${cssVarPrepend}-${configKey}`;
      colorDataList.push({
        type,
        cssVar,
        val: getComputedStyle(targetEl).getPropertyValue(cssVar).trim(),
      });
    });
    return colorDataList;
  };

  onMounted(() => {
    GlobalEventBus.on('onSetThemeVariables', () => {
      configList.value = getConfigDataList();
    });
  });

  const configList = ref(getConfigDataList());

  watch(isDark, () => {
    nextTick(() => (configList.value = getConfigDataList()));
  });

  return { configList };
};
