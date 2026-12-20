import { defineTheme } from './defineTheme';
import type { ResolvedUITheme } from './types';

const defaultExtraColors = {
  brand: '#2563eb',
  accent: '#7c3aed',
  highlight: '#14b8a6',
};

/** 内置默认主题列表：athena、uplus、purple */
export const defaultThemeList: ResolvedUITheme[] = [
  defineTheme({
    name: 'athena',
    base: {
      'extra-color': defaultExtraColors,
    },
  }),
  defineTheme({
    name: 'uplus',
    base: {
      color: {
        primary: '#67aef7',
        secondary: '#67aef7',
        success: '#62d65c',
        warning: '#f39800',
        danger: '#fc7373',
        info: '#969eb3',
      },
      'extra-color': defaultExtraColors,
      'font-size': {
        small: '13px',
      },
      'component-size': {
        mini: '24px',
        small: '32px',
        DEFAULT: '40px',
        large: '48px',
      },
    },
    light: {
      'text-color': {
        primary: '#222222',
        regular: '#666666',
        secondary: '#999999',
        placeholder: '#bbbbbb',
        disabled: '#cccccc',
      },
      'bg-color': {
        DEFAULT: '#ffffff',
        page: '#f8f9fa',
        secondary: '#f2f3f4',
      },
      'border-color': {
        exlighter: '#f2f6fc',
        lighter: '#ebeef5',
        light: '#e4e7ed',
        DEFAULT: '#dcdfe6',
        dark: '#d4d7de',
        darker: '#cdd0d6',
        exdarker: '#cdd0d6',
      },
      'fill-color': {
        blank: '#ffffff',
        reverse: '#000000',
        exlighter: '#fafcff',
        lighter: '#fafafa',
        light: '#f5f7fa',
        DEFAULT: '#f0f2f5',
        dark: '#ebedf0',
        darker: '#e6e8eb',
        exdarker: '#e6e8eb',
      },
    },
    dark: {
      'text-color': {
        primary: '#e5eaf3',
        regular: '#cfd3dc',
        secondary: '#a3a6ad',
        placeholder: '#8d9095',
        disabled: '#6c6e72',
      },
      'bg-color': {
        DEFAULT: '#252525',
        page: '#181818',
        secondary: '#111111',
      },
      'border-color': {
        exlighter: '#2B2B2C',
        lighter: '#363637',
        light: '#414243',
        DEFAULT: '#4C4D4F',
        dark: '#58585B',
        darker: '#636466',
        exdarker: '#636466',
      },
      'fill-color': {
        blank: 'transparent',
        reverse: '#ffffff',
        exlighter: '#191919',
        lighter: '#1D1D1D',
        light: '#262727',
        DEFAULT: '#303030',
        dark: '#39393A',
        darker: '#424243',
        exdarker: '#424243',
      },
    },
  }),
  defineTheme({
    name: 'purple',
    base: {
      color: {
        primary: '#7955FC',
        secondary: '#7955FC',
        success: '#18D654',
        warning: '#faad14',
        danger: '#f5222d',
        info: '#8c8c8c',
      },
      'extra-color': defaultExtraColors,
      'border-radius': {
        small: '4px',
        base: '6px',
        large: '8px',
        huge: '10px',
        round: '20px',
        circle: '100%',
      },
      'font-size': {
        small: '13px',
      },
    },
    light: {
      'text-color': {
        primary: '#131b26',
        regular: '#5f6165',
        secondary: '#96979c',
        placeholder: '#cacbd0',
        disabled: '#c0c4cc',
      },
      'bg-color': {
        DEFAULT: '#ffffff',
        page: '#F6F5F7',
        secondary: '#F2F1F3',
      },
      'border-color': {
        exlighter: '#f2f6fc',
        lighter: '#ebeef5',
        light: '#e4e7ed',
        DEFAULT: '#dcdfe6',
        dark: '#d4d7de',
        darker: '#cdd0d6',
        exdarker: '#cdd0d6',
      },
      'fill-color': {
        blank: '#ffffff',
        reverse: '#000000',
        exlighter: '#fafcff',
        lighter: '#f8fafc',
        light: '#f5f7fa',
        DEFAULT: '#f0f2f5',
        dark: '#ebedf0',
        darker: '#e6e8eb',
        exdarker: '#e6e8eb',
      },
    },
    dark: {
      'text-color': {
        primary: '#ffffff',
        regular: '#cfd3dc',
        secondary: '#a3a6ad',
        placeholder: '#8d9095',
        disabled: '#6c6e72',
      },
      'bg-color': {
        DEFAULT: '#202024',
        page: '#1C1A22',
        secondary: '#0F0E13',
      },
      'border-color': {
        exlighter: '#212833',
        lighter: '#313a47',
        light: '#3a4554',
        DEFAULT: '#444f5e',
        dark: '#576273',
        darker: '#677282',
        exdarker: '#677282',
      },
      'fill-color': {
        blank: 'transparent',
        reverse: '#ffffff',
        exlighter: '#252c38',
        lighter: '#222b38',
        light: '#1f2733',
        DEFAULT: '#1e2633',
        dark: '#1a222e',
        darker: '#171e29',
        exdarker: '#171e29',
      },
    },
  }),
];
