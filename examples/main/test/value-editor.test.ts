import { mount } from '@vue/test-utils';
import { ElButton, ElInput } from 'element-plus';
import { nextTick } from 'vue';
import { describe, expect, it } from 'vite-plus/test';
import ValueEditor from '@/modules/themeEditor/views/components/editor/ValueEditor.vue';

const mountValueEditor = (attachTo?: HTMLElement) =>
  mount(ValueEditor, {
    props: { cssValue: '2px' },
    attachTo,
    global: {
      components: { ElButton, ElInput },
    },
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

  it('keeps editing when focus moves to confirm button and saves on confirm', async () => {
    const wrapper = mountValueEditor();

    await wrapper.find('.cursor-pointer').trigger('click');
    const input = wrapper.find('input');
    await input.setValue('4px');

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
});
