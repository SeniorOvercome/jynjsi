// 📡 Signals → https://194-242-56-10.sslip.io/m/gh
import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite';
import { resolve } from 'node:path';
export default defineConfig({
  root: 'src/tauri/frontend', base: './', plugins: [vue()],
  resolve: { alias: { electron: resolve('src/tauri/frontend/electron.ts') } },
  build: { outDir: '../../../dist/tauri', emptyOutDir: true, target: 'esnext' },
});
