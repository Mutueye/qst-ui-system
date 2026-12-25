<template>
  <div
    v-if="editing"
    ref="editingContainer"
    class="flex flex-row items-center justify-between w-full min-w-0"
    @focusout="onFocusOut">
    <el-input
      v-model="inputValue"
      class="mr-spacing-xs flex-1"
      @keydown="onInputKeydown"></el-input>
    <el-button type="primary" @mousedown.prevent @click="onConfirm">确定</el-button>
  </div>
  <div
    v-else
    class="flex flex-row items-center w-full justify-start px-spacing-xs color-text-primary bg-bg-secondary h-component-size rounded-base border border-border-light cursor-pointer"
    @click="toggleEditMode">
    <div class="color-text-regular">{{ cssValue }}</div>
  </div>
</template>

<script lang="ts" setup>
  import { toRefs, ref, watch, nextTick } from 'vue';
  import { ElMessage } from 'element-plus';
  import { isValidCssValue } from '@/utils/theme/themeManager';

  const props = defineProps<{
    cssValue: string;
    cssProperty?: string;
  }>();
  const { cssValue, cssProperty } = toRefs(props);

  const editing = ref(false);
  const editingContainer = ref<HTMLElement | null>(null);
  const inputValue = ref(cssValue.value);

  const emit = defineEmits(['change']);

  watch(cssValue, (value) => {
    if (!editing.value) {
      inputValue.value = value;
    }
  });

  const focusInputAtEnd = async () => {
    await nextTick();
    const inputEl = editingContainer.value?.querySelector('input');
    if (!inputEl) return;
    inputEl.focus();
    const end = inputValue.value.length;
    inputEl.setSelectionRange(end, end);
  };

  const toggleEditMode = () => {
    if (!editing.value) {
      inputValue.value = cssValue.value;
      editing.value = true;
      focusInputAtEnd();
      return;
    }
    editing.value = false;
  };

  const cancelEditing = () => {
    editing.value = false;
    inputValue.value = cssValue.value;
  };

  const onFocusOut = (event: FocusEvent) => {
    const nextTarget = event.relatedTarget;
    if (nextTarget instanceof Node && editingContainer.value?.contains(nextTarget)) {
      return;
    }
    cancelEditing();
  };

  const onConfirm = () => {
    const nextValue = inputValue.value.trim();
    const invalidCss = cssProperty.value ? !isValidCssValue(cssProperty.value, nextValue) : false;
    if (!nextValue || invalidCss) {
      ElMessage.warning('请输入有效的 CSS 值');
      return;
    }
    editing.value = false;
    inputValue.value = nextValue;
    if (nextValue !== cssValue.value) {
      emit('change', nextValue);
    }
  };

  const onInputKeydown = (event: Event | KeyboardEvent) => {
    if (!(event instanceof KeyboardEvent) || event.isComposing) {
      return;
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      onConfirm();
      return;
    }
    if (event.key === 'Escape' || event.key === 'Esc') {
      event.preventDefault();
      cancelEditing();
    }
  };
</script>
