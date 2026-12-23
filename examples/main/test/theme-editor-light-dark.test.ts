import { mount } from '@vue/test-utils';
import { defineComponent, h } from 'vue';
import { createPinia } from 'pinia';
import { ElRadioButton, ElRadioGroup } from 'element-plus';
import { beforeEach, describe, expect, it } from 'vite-plus/test';
import { DayNightModeEnum, ThemeCategory, defaultThemeList } from '@itshixun/qst-ui-system';
import type { UITheme } from '@itshixun/qst-ui-system';
import ThemeEditor from '@/modules/themeEditor/views/ThemeEditor.vue';
import ThemeModeScope from '@/modules/themeEditor/views/components/ThemeModeScope.vue';
import { useThemeMode } from '@/modules/themeEditor/views/composables/useThemeMode';
import {
  getEditorCategoryGroups,
  getThemeCssVarMap,
  setThemeCategoryValue,
} from '@/utils/theme/themeManager';

const cloneTheme = (): UITheme => JSON.parse(JSON.stringify(defaultThemeList[0])) as UITheme;

describe('theme editor light/dark modes', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.className = '';
  });

  it('splits color and color-independent editor categories in order', () => {
    const { colorCategories, nonColorCategories } = getEditorCategoryGroups();

    expect(colorCategories.map((item) => item.category)).toEqual([
      ThemeCategory.Color,
      ThemeCategory.TextColor,
      ThemeCategory.BgColor,
      ThemeCategory.BorderColor,
      ThemeCategory.FillColor,
      ThemeCategory.ExtraColor,
    ]);
    expect(nonColorCategories.map((item) => item.category)).toEqual([
      ThemeCategory.BorderRadius,
      ThemeCategory.Spacing,
      ThemeCategory.FontSize,
      ThemeCategory.ComponentSize,
    ]);
  });

  it('updates color tokens only in the selected light or dark mode', () => {
    const theme = cloneTheme();

    setThemeCategoryValue(theme, ThemeCategory.Color, 'primary', '#102030', DayNightModeEnum.light);
    expect(theme.config.light.color.primary).toBe('#102030');
    expect(theme.config.dark.color.primary).toBe('#217aff');

    setThemeCategoryValue(theme, ThemeCategory.Color, 'primary', '#f0f1f2', DayNightModeEnum.dark);
    expect(theme.config.light.color.primary).toBe('#102030');
    expect(theme.config.dark.color.primary).toBe('#f0f1f2');
  });

  it('syncs color-independent tokens across light and dark modes', () => {
    const theme = cloneTheme();

    setThemeCategoryValue(theme, ThemeCategory.Spacing, 'xs', '18px', DayNightModeEnum.dark, true);

    expect(theme.config.light.spacing.xs).toBe('18px');
    expect(theme.config.dark.spacing.xs).toBe('18px');
  });

  it('resolves theme css variables for the selected preview mode', () => {
    const theme = cloneTheme();
    theme.config.light.color.primary = '#112233';
    theme.config.dark.color.primary = '#aabbcc';

    const lightVars = getThemeCssVarMap(theme, DayNightModeEnum.light);
    const darkVars = getThemeCssVarMap(theme, DayNightModeEnum.dark);

    expect(lightVars['--el-color-primary']).toBe('#112233');
    expect(darkVars['--el-color-primary']).toBe('#aabbcc');
    expect(lightVars['--el-color-primary-light-1']).not.toBe(
      darkVars['--el-color-primary-light-1'],
    );
  });

  it('provides local mode and scope class to descendants', async () => {
    const ModeProbe = defineComponent({
      setup() {
        const mode = useThemeMode();
        return () => h('span', mode?.value ?? 'global');
      },
    });

    const wrapper = mount(ThemeModeScope, {
      props: { mode: DayNightModeEnum.dark },
      slots: { default: () => h(ModeProbe) },
    });

    expect(wrapper.classes()).toContain('--el-dark');
    expect(wrapper.text()).toBe('dark');

    await wrapper.setProps({ mode: DayNightModeEnum.light });
    expect(wrapper.classes()).toContain('--el-light');
    expect(wrapper.text()).toBe('light');
  });

  it('shows one preview set and toggles its local mode from the preview header', async () => {
    const wrapper = mount(ThemeEditor, {
      global: {
        plugins: [createPinia()],
        components: { ElRadioGroup, ElRadioButton },
        stubs: {
          ThemeBtn: true,
          EditorSection: true,
          MainColorPreview: true,
          TextColorPreview: true,
          BgColorPreview: true,
          BorderColorPreview: true,
          FillColorPreview: true,
          ExtraColorPreview: true,
          BorderRadiusPreview: true,
          SpacePreview: true,
          FontSizePreview: true,
          ComponentSizePreview: true,
          MessPreview: true,
          AddThemeDialog: true,
          ExportJsonDialog: true,
          'el-scrollbar': { template: '<div><slot /></div>' },
          'el-button': { template: '<button><slot /></button>' },
          'el-dropdown': { template: '<div><slot /></div>' },
          'el-dropdown-menu': { template: '<div><slot /></div>' },
          'el-dropdown-item': { template: '<div><slot /></div>' },
          'el-collapse': { template: '<div><slot /></div>' },
          'el-collapse-item': { template: '<div><slot name="title" /><slot /></div>' },
        },
      },
    });

    const preview = wrapper.find('[data-preview-mode]');
    expect(wrapper.findAll('[data-preview-mode]')).toHaveLength(1);
    expect(preview.attributes('data-preview-mode')).toBe('light');
    expect(preview.text()).toContain('预览');
    expect(preview.find('.el-radio-group').exists()).toBe(true);
    expect(wrapper.findAll('.el-radio-button')).toHaveLength(2);

    const radios = wrapper.findAll('input[type="radio"]');
    expect(radios).toHaveLength(2);

    await radios[1].setValue();
    expect(wrapper.find('[data-preview-mode="dark"]').exists()).toBe(true);
    expect(wrapper.find('[data-preview-mode="light"]').exists()).toBe(false);
    expect(wrapper.find('[data-preview-mode="dark"]').text()).toContain('预览');
    expect(wrapper.find('.el-radio-button.is-active').text()).toContain('Dark');

    await radios[0].setValue();
    expect(wrapper.find('[data-preview-mode="light"]').exists()).toBe(true);
    expect(wrapper.find('[data-preview-mode="dark"]').exists()).toBe(false);
    expect(wrapper.find('.el-radio-button.is-active').text()).toContain('Light');
  });
});
