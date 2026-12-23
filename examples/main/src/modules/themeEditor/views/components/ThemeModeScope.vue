<template>
  <section :class="[modeClass, 'flex flex-col bg-bg color-text-primary']">
    <slot />
  </section>
</template>

<script lang="ts" setup>
  import { computed } from 'vue';
  import type { DayNightModeEnum } from '@itshixun/qst-ui-system';
  import { provideThemeMode } from '../composables/useThemeMode';

  const props = defineProps<{ mode: DayNightModeEnum }>();

  provideThemeMode(computed(() => props.mode));
  const modeClass = computed(() => `--el-${props.mode}`);
</script>
