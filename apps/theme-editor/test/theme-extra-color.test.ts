import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, getActivePinia, setActivePinia } from 'pinia';
import { nextTick } from 'vue';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import {
  ThemeCategory,
  defaultThemeList,
  generateThemeVariableStyles,
} from '@itshixun/qst-ui-system';
import { generateUnocssTheme } from '@itshixun/qst-ui-system/unocss';
import { GlobalEventBus } from '@/EventBus';
import { useToggleDayNight } from '@/componsables/useToggleDayNight';
import { useThemeStore } from '@/store/theme';
import ExtraColorPreview from '@/modules/themeEditor/views/components/perviewer/ExtraColorPreview.vue';

vi.mock('@/componsables/useToggleDayNight', async () => {
  const { computed, ref } = await import('vue');
  const { DayNightModeEnum: ModeEnum } = await import('@itshixun/qst-ui-system');
  const isDark = ref(false);
  const dayNightMode = computed(() => (isDark.value ? ModeEnum.dark : ModeEnum.light));

  return {
    useToggleDayNight: () => ({
      isDark,
      dayNightMode,
      toggleDayNight: () => {
        isDark.value = !isDark.value;
      },
    }),
  };
});

const expectedExtraColors = {
  brand: '#2563eb',
  accent: '#7c3aed',
  highlight: '#14b8a6',
};

describe('default theme extra colors', () => {
  it('adds three extra colors to every default theme in light and dark mode', () => {
    expect(defaultThemeList).toHaveLength(3);
    defaultThemeList.forEach((theme) => {
      expect(theme.config.light[ThemeCategory.ExtraColor]).toEqual(expectedExtraColors);
      expect(theme.config.dark[ThemeCategory.ExtraColor]).toEqual(expectedExtraColors);
    });
  });

  it('emits extra color css variables and rgb variables', () => {
    const css = generateThemeVariableStyles({ themeList: defaultThemeList, namespace: '--el' });

    expect(css).toContain('--el-extra-color-brand: #2563eb;');
    expect(css).toMatch(/--el-extra-color-brand-rgb:\s*37,\s*99,\s*235;/);
    expect(css).toContain('--el-extra-color-accent: #7c3aed;');
    expect(css).toMatch(/--el-extra-color-accent-rgb:\s*124,\s*58,\s*237;/);
    expect(css).toContain('--el-extra-color-highlight: #14b8a6;');
    expect(css).toMatch(/--el-extra-color-highlight-rgb:\s*20,\s*184,\s*166;/);
  });

  it('maps default extra colors to the UnoCSS theme', () => {
    expect(generateUnocssTheme({ themeList: defaultThemeList }).colors.extra).toEqual({
      brand: 'var(--el-extra-color-brand)',
      accent: 'var(--el-extra-color-accent)',
      highlight: 'var(--el-extra-color-highlight)',
    });
  });
});

describe('theme editor extra color preview', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.className = '';
    document.body.className = '';
    document.body.innerHTML = '<div id="app"></div>';
    setActivePinia(createPinia());
    useToggleDayNight().isDark.value = false;
  });

  it('renders each extra color from the current theme', async () => {
    const pinia = getActivePinia();
    const wrapper = mount(ExtraColorPreview, { global: { plugins: [pinia] } });
    await nextTick();

    expect(wrapper.text()).toContain('自定义附加色');
    expect(wrapper.text()).toContain('brand');
    expect(wrapper.text()).toContain('#2563eb');
    expect(wrapper.text()).toContain('accent');
    expect(wrapper.text()).toContain('#7c3aed');
    expect(wrapper.text()).toContain('highlight');
    expect(wrapper.text()).toContain('#14b8a6');
    expect(wrapper.findAll('.grid > div')).toHaveLength(3);

    wrapper.unmount();
  });

  it('updates on theme, mode and config changes and handles empty config', async () => {
    const pinia = getActivePinia();
    const store = useThemeStore();
    const { toggleDayNight } = useToggleDayNight();
    const wrapper = mount(ExtraColorPreview, { global: { plugins: [pinia] } });
    await nextTick();

    store.themeList[0].config.light[ThemeCategory.ExtraColor] = { lightOnly: '#123456' };
    store.themeList[0].config.dark[ThemeCategory.ExtraColor] = { darkOnly: '#abcdef' };
    GlobalEventBus.emit('onSetThemeVariables');
    await nextTick();
    expect(wrapper.text()).toContain('lightOnly');
    expect(wrapper.text()).toContain('#123456');
    expect(wrapper.findAll('.grid > div')).toHaveLength(1);

    toggleDayNight();
    await flushPromises();
    expect(wrapper.text()).toContain('darkOnly');
    expect(wrapper.text()).toContain('#abcdef');

    store.themeList[1].config.light[ThemeCategory.ExtraColor] = { switched: '#654321' };
    store.themeList[1].config.dark[ThemeCategory.ExtraColor] = { switched: '#654321' };
    store.setCurrentThemeName('uplus');
    await flushPromises();
    expect(wrapper.text()).toContain('switched');
    expect(wrapper.text()).toContain('#654321');
    expect(wrapper.findAll('.grid > div')).toHaveLength(1);

    store.themeList[1].config.light[ThemeCategory.ExtraColor] = {};
    store.themeList[1].config.dark[ThemeCategory.ExtraColor] = {};
    GlobalEventBus.emit('onSetThemeVariables');
    await nextTick();
    expect(wrapper.findAll('.grid > div')).toHaveLength(0);

    wrapper.unmount();
  });
});
