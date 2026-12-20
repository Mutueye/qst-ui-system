import type { ThemeOption } from '../src';
import type { ThemeStorage, ThemeTargetElement } from '../src/theme/types';

const element: HTMLElement = document.documentElement;
const storage: Storage = window.localStorage;
const target: ThemeTargetElement = element;
const themeStorage: ThemeStorage = storage;
const options: ThemeOption = { targetEl: element, themeStorage: storage };
const arrayOptions: ThemeOption = { targetEl: [element] };

void [target, themeStorage, options, arrayOptions];
