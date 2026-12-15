import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

const src = fileURLToPath(new URL('../src', import.meta.url));

export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  base: './',
  plugins: [react()],
  resolve: {
    alias: [
      { find: '@meghjs/meghui-react/styles.css', replacement: `${src}/styles/megh-ui-future.css` },
      { find: '@meghjs/meghui-react', replacement: `${src}/index.ts` },
    ],
  },
  build: { outDir: 'dist', emptyOutDir: true },
  server: { port: 5181 },
  preview: { port: 5182 },
});
