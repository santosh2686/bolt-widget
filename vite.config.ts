import { configDefaults, defineConfig } from 'vitest/config';
import preact from '@preact/preset-vite';
import { resolve } from 'node:path';

// `vite build` builds the demo site (two host pages).
// `vite build --mode widget` builds the single embeddable file dist/bolt.js.
// `vitest` runs the unit tests (Testing Library for Preact in jsdom: the same API as React Testing Library).
// The code is written against the React API; the preset aliases react and react-dom to preact/compat (about 4× smaller).
const css = { preprocessorOptions: { scss: { api: 'modern' as const } } };

export default defineConfig(({ mode }) =>
  mode === 'widget'
    ? {
        plugins: [preact()],
        css,
        define: { 'process.env.NODE_ENV': '"production"' },
        build: {
          emptyOutDir: false,
          lib: { entry: resolve(__dirname, 'src/embed.tsx'), name: 'Bolt', formats: ['iife'], fileName: () => 'bolt.js' },
        },
      }
    : {
        plugins: [preact()],
        css,
        build: {
          rollupOptions: {
            input: { sanford: resolve(__dirname, 'index.html') },
          },
        },
        test: { environment: 'jsdom', setupFiles: './src/test/setup.ts', css: false, exclude: [...configDefaults.exclude, 'e2e/**'] },
      },
);
