import type { ThemeOption } from '../dist';
import type { ThemeStorage, ThemeTargetElement } from '../dist/theme/types';

const element: HTMLElement = document.documentElement;
const storage: Storage = window.localStorage;
const target: ThemeTargetElement = element;
const themeStorage: ThemeStorage = storage;
const options: ThemeOption = { targetEl: element, themeStorage: storage };

void [target, themeStorage, options];
