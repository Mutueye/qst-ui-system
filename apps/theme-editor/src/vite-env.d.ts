/// <reference types="vite/client" />

interface ImportMetaEnv {
  VITE_API_BASE_PATH: string;
  VITE_API_GATEWAY: string;
  VITE_APP_BASE_PATH: string;
}

declare module '*.vue' {
  import type { DefineComponent } from 'vue';
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type, @typescript-eslint/no-explicit-any
  const component: DefineComponent<{}, {}, any>;
  export default component;
}

// Vite virtual theme CSS module provided by @itshixun/qst-ui-system/vite
declare module 'virtual:qst-theme.css';
