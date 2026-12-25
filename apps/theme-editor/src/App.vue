<template>
  <RouterView />
</template>

<script setup lang="ts">
  import { onMounted } from 'vue';
  import { storeToRefs } from 'pinia';
  import { useThemeStore } from './store/theme';

  const themeStore = useThemeStore();
  const { currentThemeName } = storeToRefs(themeStore);

  onMounted(() => {
    if (currentThemeName.value) {
      themeStore.setCurrentThemeName(currentThemeName.value);
    }
  });
</script>
