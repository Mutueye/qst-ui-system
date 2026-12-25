import { mount } from '@vue/test-utils';
import { ElButton, ElInput, ElMessage } from 'element-plus';
import { nextTick } from 'vue';
import { ThemeCategory } from '@itshixun/qst-ui-system';
import { createPinia, setActivePinia } from 'pinia';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';
import ValueEditor from '@/modules/themeEditor/views/components/editor/ValueEditor.vue';
import EditorSection from '@/modules/themeEditor/views/components/editor/EditorSection.vue';
import { useThemeStore } from '@/store/theme';
import {
  editorCategories,
  getEditorCategoryGroups,
  isValidCssValue,
} from '@/utils/theme/themeManager';

const mountValueEditor = (attachTo?: HTMLElement) =>
  mount(ValueEditor, {
    props: { cssValue: '2px', cssProperty: 'border-radius' },
    attachTo,
    global: {
      components: { ElButton, ElInput },
    },
  });

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('ValueEditor', () => {
  it('returns to the read-only display when the input loses focus', async () => {
    const wrapper = mountValueEditor(document.body);

    await wrapper.find('.cursor-pointer').trigger('click');
    expect(wrapper.find('input').exists()).toBe(true);
    expect(wrapper.find('button').text()).toBe('确定');

    const input = wrapper.find('input');
    await input.setValue('4px');
    input.element.focus();
    input.element.blur();
    await nextTick();

    expect(wrapper.find('input').exists()).toBe(false);
    expect(wrapper.find('button').exists()).toBe(false);
    expect(wrapper.text()).toBe('2px');
    expect(wrapper.emitted('change')).toBeUndefined();
    wrapper.unmount();
  });

  it('focuses the input with cursor at the end of its value when entering edit mode', async () => {
    const wrapper = mountValueEditor(document.body);

    await wrapper.find('.cursor-pointer').trigger('click');
    await nextTick();

    const input = wrapper.find('input');
    expect(input.exists()).toBe(true);
    const inputEl = input.element as HTMLInputElement;
    expect(document.activeElement).toBe(inputEl);
    expect(inputEl.selectionStart).toBe('2px'.length);
    expect(inputEl.selectionEnd).toBe('2px'.length);
    expect(wrapper.emitted('change')).toBeUndefined();

    await input.trigger('keydown', { key: 'Escape' });
    expect(wrapper.find('input').exists()).toBe(false);
    expect(wrapper.text()).toBe('2px');
    wrapper.unmount();
  });

  it('keeps editing when focus moves to confirm button and saves on confirm', async () => {
    const wrapper = mountValueEditor();

    await wrapper.find('.cursor-pointer').trigger('click');
    const input = wrapper.find('input');
    await input.setValue(' 4px ');

    const button = wrapper.find('button');
    const mousedown = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
    button.element.dispatchEvent(mousedown);
    expect(mousedown.defaultPrevented).toBe(true);
    await input.trigger('focusout', { relatedTarget: button.element });

    expect(wrapper.find('input').exists()).toBe(true);

    await button.trigger('click');
    expect(wrapper.find('input').exists()).toBe(false);
    expect(wrapper.emitted('change')?.[0]).toEqual(['4px']);
  });

  it('submits the trimmed valid value and exits editing when pressing Enter', async () => {
    vi.stubGlobal('CSS', {
      supports: (property: string, value: string) =>
        property === 'border-radius' && value === '4px',
    });
    const wrapper = mountValueEditor();

    await wrapper.find('.cursor-pointer').trigger('click');
    const input = wrapper.find('input');
    await input.setValue(' 4px ');
    await input.trigger('keydown', { key: 'Enter' });

    expect(wrapper.find('input').exists()).toBe(false);
    expect(wrapper.emitted('change')?.[0]).toEqual(['4px']);
    await wrapper.setProps({ cssValue: '4px' });
    expect(wrapper.text()).toBe('4px');
    wrapper.unmount();
  });

  it('keeps editing with the invalid value when pressing Enter fails validation', async () => {
    const warningSpy = vi.spyOn(ElMessage, 'warning').mockReturnValue(undefined as never);
    vi.stubGlobal('CSS', { supports: () => false });
    const wrapper = mountValueEditor();

    await wrapper.find('.cursor-pointer').trigger('click');
    const input = wrapper.find('input');
    await input.setValue('not-a-radius');
    await input.trigger('keydown', { key: 'Enter' });

    expect(warningSpy).toHaveBeenCalledWith('请输入有效的 CSS 值');
    expect(wrapper.find('input').exists()).toBe(true);
    expect((wrapper.find('input').element as HTMLInputElement).value).toBe('not-a-radius');
    expect(wrapper.emitted('change')).toBeUndefined();
    wrapper.unmount();
  });

  it('cancels editing and restores the original value when pressing Escape', async () => {
    const warningSpy = vi.spyOn(ElMessage, 'warning').mockReturnValue(undefined as never);
    const wrapper = mountValueEditor();

    await wrapper.find('.cursor-pointer').trigger('click');
    const input = wrapper.find('input');
    await input.setValue('4px');
    await input.trigger('keydown', { key: 'Escape' });

    expect(warningSpy).not.toHaveBeenCalled();
    expect(wrapper.find('input').exists()).toBe(false);
    expect(wrapper.text()).toBe('2px');
    expect(wrapper.emitted('change')).toBeUndefined();
    wrapper.unmount();
  });

  it('shows a warning and keeps the invalid value while editing when confirm fails validation', async () => {
    const warningSpy = vi.spyOn(ElMessage, 'warning').mockReturnValue(undefined as never);
    vi.stubGlobal('CSS', {
      supports: (property: string, value: string) =>
        property === 'border-radius' && value === '4px',
    });
    const wrapper = mountValueEditor();

    await wrapper.find('.cursor-pointer').trigger('click');
    const input = wrapper.find('input');
    await input.setValue('not-a-radius');
    await wrapper.find('button').trigger('click');

    expect(warningSpy).toHaveBeenCalledWith('请输入有效的 CSS 值');
    expect(wrapper.find('input').exists()).toBe(true);
    expect((wrapper.find('input').element as HTMLInputElement).value).toBe('not-a-radius');
    expect(wrapper.emitted('change')).toBeUndefined();
    wrapper.unmount();
  });

  it('rejects empty and unsafe CSS values without leaving editing', async () => {
    const warningSpy = vi.spyOn(ElMessage, 'warning').mockReturnValue(undefined as never);
    const supports = vi.fn(() => true);
    vi.stubGlobal('CSS', { supports });
    const wrapper = mountValueEditor();

    await wrapper.find('.cursor-pointer').trigger('click');
    await wrapper.find('input').setValue('2px; color: red');
    await wrapper.find('button').trigger('click');

    expect(supports).not.toHaveBeenCalled();
    expect(warningSpy).toHaveBeenCalledTimes(1);
    expect(wrapper.find('input').exists()).toBe(true);
    expect((wrapper.find('input').element as HTMLInputElement).value).toBe('2px; color: red');

    await wrapper.find('input').setValue('   ');
    await wrapper.find('button').trigger('click');

    expect(warningSpy).toHaveBeenCalledTimes(2);
    expect(wrapper.find('input').exists()).toBe(true);
    expect((wrapper.find('input').element as HTMLInputElement).value).toBe('   ');
    expect(wrapper.emitted('change')).toBeUndefined();
    wrapper.unmount();
  });

  it('maps color-independent fields to their CSS validation properties', () => {
    const { nonColorCategories } = getEditorCategoryGroups();

    expect(nonColorCategories.map((item) => [item.category, item.cssProperty])).toEqual([
      [ThemeCategory.BorderRadius, 'border-radius'],
      [ThemeCategory.Spacing, 'margin'],
      [ThemeCategory.FontSize, 'font-size'],
      [ThemeCategory.ComponentSize, 'width'],
    ]);
  });

  it('validates color-independent values through EditorSection without changing the theme', async () => {
    const warningSpy = vi.spyOn(ElMessage, 'warning').mockReturnValue(undefined as never);
    vi.stubGlobal('CSS', {
      supports: (property: string, value: string) => property === 'margin' && value === '20px',
    });
    const pinia = createPinia();
    setActivePinia(pinia);
    const wrapper = mount(EditorSection, {
      props: {
        editorCategory: editorCategories.find((item) => item.category === ThemeCategory.Spacing)!,
      },
      global: {
        plugins: [pinia],
        components: { ElButton, ElInput },
      },
    });

    await wrapper.findAll('.cursor-pointer')[0].trigger('click');
    await wrapper.find('input').setValue('not-a-length');
    await wrapper.find('button').trigger('click');

    expect(warningSpy).toHaveBeenCalledWith('请输入有效的 CSS 值');
    expect(wrapper.find('input').exists()).toBe(true);
    expect((wrapper.find('input').element as HTMLInputElement).value).toBe('not-a-length');

    const themeStore = useThemeStore();
    expect(themeStore.currentThemeData.config.light.spacing.xxxs).toBe('4px');
    expect(themeStore.currentThemeData.config.dark.spacing.xxxs).toBe('4px');
    expect(wrapper.findComponent(ValueEditor).emitted('change')).toBeUndefined();
    wrapper.unmount();
  });

  it('validates CSS values via CSS.supports and rejects unsafe values', () => {
    const supports = vi.fn(
      (property: string, value: string) => property === 'font-size' && value === '14px',
    );
    vi.stubGlobal('CSS', { supports });

    expect(isValidCssValue('font-size', '14px')).toBe(true);
    expect(isValidCssValue('font-size', 'not-a-size')).toBe(false);
    expect(isValidCssValue('font-size', '')).toBe(false);
    expect(isValidCssValue('font-size', '14px; color: red')).toBe(false);
    expect(supports).not.toHaveBeenCalledWith('font-size', '');
    expect(supports).not.toHaveBeenCalledWith('font-size', '14px; color: red');
  });
});
