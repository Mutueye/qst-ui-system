import { inject, provide } from 'vue';
import type { InjectionKey, Ref } from 'vue';
import type { DayNightModeEnum } from '@itshixun/qst-ui-system';

export const themeModeInjectionKey: InjectionKey<Ref<DayNightModeEnum>> =
  Symbol('theme-editor-mode');

export const provideThemeMode = (mode: Ref<DayNightModeEnum>) => {
  provide(themeModeInjectionKey, mode);
};

export const useThemeMode = () => inject(themeModeInjectionKey, null);
