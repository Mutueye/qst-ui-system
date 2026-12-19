import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, describe, expect, it } from 'vite-plus/test';
import { THEME_BASE_CLASS } from '@itshixun/qst-ui-system';
import { useThemeStore } from '@/store/theme';

describe('example theme target', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.className = '';
    document.body.className = '';
    document.body.innerHTML = '<div id="app"></div>';
    setActivePinia(createPinia());
  });

  it('mounts theme classes on documentElement so the html dark class matches dark tokens', () => {
    const themeStore = useThemeStore();
    themeStore.setCurrentThemeName('purple');

    expect(document.documentElement.classList.contains(THEME_BASE_CLASS)).toBe(true);
    expect(document.documentElement.classList.contains('purple')).toBe(true);
    expect(document.body.classList.contains(THEME_BASE_CLASS)).toBe(false);
    expect(document.body.classList.contains('purple')).toBe(false);

    document.documentElement.classList.add('dark');
    expect(document.documentElement.matches('.qst-theme.purple.dark')).toBe(true);
  });
});
