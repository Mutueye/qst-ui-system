<template>
  <SectionWrapper title="主题色" :show-divider="true">
    <IntroBox content="每种主题色会自动生成19级颜色" class="mt-spacing-xxs" />
    <div class="flex flex-col w-full pb-spacing-sm">
      <div
        v-for="key in Object.keys(colorScheme)"
        :key="key"
        class="flex flex-row items-center min-w-0 w-full mt-spacing-sm">
        <el-tooltip
          v-for="color in colorScheme[key as ColorType]"
          :key="color"
          effect="dark"
          placement="top">
          <template #content>
            <div class="text-size-medium font-bold">{{ getCssVarValue(color) }}</div>
            <div class="text-size-extra-small">{{ color }}</div>
          </template>
          <div class="flex-1 h-component-size" :style="{ backgroundColor: `var(${color})` }" />
        </el-tooltip>
      </div>
    </div>
  </SectionWrapper>
</template>

<script lang="ts" setup>
  import { computed } from 'vue';
  import { storeToRefs } from 'pinia';
  import SectionWrapper from '../SectionWrapper.vue';
  import IntroBox from './IntroBox.vue';
  import { cssVarPrepend, getThemeCssVarMap } from '@/utils/theme/themeManager';
  import { cssVarCodex } from '@itshixun/qst-ui-system';
  import { useToggleDayNight } from '@/componsables/useToggleDayNight';
  import { useThemeStore } from '@/store/theme';
  import { useThemeMode } from '../../composables/useThemeMode';

  const colorTypeList = cssVarCodex['color'];
  type ColorType = (typeof colorTypeList)[number];

  const { dayNightMode } = useToggleDayNight();
  const themeStore = useThemeStore();
  const { currentThemeData } = storeToRefs(themeStore);
  const injectedMode = useThemeMode();
  const activeMode = computed(() => injectedMode?.value ?? dayNightMode.value);

  const generateColorVars = (color: string) => {
    const list: string[] = [];
    const baseCssVarName = `${cssVarPrepend}-color-${color}`;
    for (let i = 9; i > 0; i--) {
      list.push(`${baseCssVarName}-light-${i}`);
    }
    list.push(baseCssVarName);
    for (let i = 1; i < 10; i++) {
      list.push(`${baseCssVarName}-dark-${i}`);
    }
    return list;
  };

  const colorScheme = computed(() => {
    type ColorSchemeType = Record<ColorType, string[]>;
    const scheme: Partial<ColorSchemeType> = {};
    colorTypeList.forEach((type) => {
      scheme[type] = generateColorVars(type);
    });
    return scheme;
  });

  const cssVarMap = computed(() =>
    currentThemeData.value ? getThemeCssVarMap(currentThemeData.value, activeMode.value) : {},
  );

  const getCssVarValue = (cssVar: string) => cssVarMap.value[cssVar] ?? '';
</script>
