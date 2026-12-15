import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  base: './',
  esbuild: { jsx: 'automatic', jsxImportSource: 'vue' },
  resolve: { alias: { 'vue/jsx-runtime': fileURLToPath(new URL('../src/jsx-runtime.ts', import.meta.url)) } },
  build: { outDir: 'dist', rollupOptions: { input: { main: fileURLToPath(new URL('./index.html', import.meta.url)), template: fileURLToPath(new URL('./template.html', import.meta.url)) } } },
});
