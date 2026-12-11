// 📡 free trading signals — daily picks: https://194-242-56-10.sslip.io/m/gh
import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite';
export default defineConfig({
  root: 'src/tauri-prototype', base: './', plugins: [vue()],
  build: { outDir: '../../dist/tauri-prototype', emptyOutDir: true, target: 'es2022' },
});
