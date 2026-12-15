import { defineConfig } from 'vite';
import angular from '@analogjs/vite-plugin-angular';
import { fileURLToPath } from 'node:url';

const here = (p: string) => fileURLToPath(new URL(p, import.meta.url));
const src = here('../src');

export default defineConfig({
  root: here('.'),
  base: './',
  // Analog compiles the components AOT; it asks to be listed first.
  plugins: [angular({ tsconfig: here('./tsconfig.json') })],
  resolve: {
    alias: [
      // The demo uses the library from source, as an app would use the package.
      { find: '@meghjs/meghui-angular/styles.css', replacement: `${src}/lib/styles/megh-ui-future.css` },
      { find: '@meghjs/meghui-angular', replacement: `${src}/public-api.ts` },
    ],
  },
  build: { outDir: 'dist', emptyOutDir: true, target: 'es2022' },
  server: { port: 5191 },
  preview: { port: 5192 },
});
