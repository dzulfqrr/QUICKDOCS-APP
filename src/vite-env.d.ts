/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_DEFAULT_SHEET_URL?: string;
  readonly VITE_DEMO_MODE?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
