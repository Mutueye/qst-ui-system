<template>
  <div v-if="configList && configList.length > 0">
    <EditorControlItem
      v-for="item in configList"
      :key="item.type"
      :title="item.type"
      :label="item.cssVar">
      <ValueEditor
        v-if="editorCategory.configType === ThemeEditorControlType.Input"
        :css-value="item.value"
        :css-property="item.cssProperty"
        @change="(val: string) => onConfigChange(val, item.type)" />
      <ColorEditor
        v-else
        :color="item.value"
        @change="(val: string) => onConfigChange(val, item.type)" />
    </EditorControlItem>
  </div>
</template>

<script lang="ts" setup>
  import { computed, toRefs } from 'vue';
  import { storeToRefs } from 'pinia';
  import { useThemeStore } from '@/store/theme';
  import { useToggleDayNight } from '@/componsables/useToggleDayNight';
  import {
    setThemeVariables,
    cssVarPrepend,
    setThemeCategoryValue,
    ThemeEditorControlType,
  } from '@/utils/theme/themeManager';
  import type { ThemeEditorCategory } from '@/utils/theme/themeManager';
  import EditorControlItem from './EditorControlItem.vue';
  import ColorEditor from './ColorEditor.vue';
  import ValueEditor from './ValueEditor.vue';
  import { useThemeMode } from '../../composables/useThemeMode';

  const { dayNightMode } = useToggleDayNight();
  const injectedMode = useThemeMode();

  const themeStore = useThemeStore();
  const { currentThemeData, themeList } = storeToRefs(themeStore);

  const props = defineProps<{ editorCategory: ThemeEditorCategory; showDivider?: boolean }>();
  const { editorCategory } = toRefs(props);

  const activeMode = computed(() => injectedMode?.value ?? dayNightMode.value);

  const targetConfigData = computed(() => {
    return currentThemeData.value.config[activeMode.value][editorCategory.value.category] as Record<
      string,
      string
    >;
  });

  const configList = computed(() => {
    return getConfigList(targetConfigData.value);
  });

  const getConfigList = (configObj: Record<string, string>) => {
    const list: { type: string; cssVar: string; value: string; cssProperty?: string }[] = [];
    if (configObj) {
      const cssProperty =
        editorCategory.value.configType === ThemeEditorControlType.Input
          ? editorCategory.value.cssProperty
          : undefined;
      Object.keys(configObj).forEach((configKey) => {
        const configVal = configObj[configKey];
        const cssVar = `${cssVarPrepend}-${editorCategory.value.category}${
          configKey === 'DEFAULT' ? '' : '-' + configKey
        }`;
        list.push({
          type: configKey,
          cssVar,
          value: configVal,
          cssProperty,
        });
      });
    }
    return list;
  };

  const onConfigChange = (val: string, configKey: string) => {
    setThemeCategoryValue(
      currentThemeData.value,
      editorCategory.value.category,
      configKey,
      val,
      activeMode.value,
      editorCategory.value.configType === ThemeEditorControlType.Input,
    );
    setThemeVariables(themeList.value);
  };
</script>
