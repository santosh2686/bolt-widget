import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

// `vite build` builds the demo site (two host pages).
// `vite build --mode widget` builds the single embeddable file dist/bolt.js.
export default defineConfig(({ mode }) =>
  mode === 'widget'
    ? {
        plugins: [react()],
        define: { 'process.env.NODE_ENV': '"production"' },
        build: {
          emptyOutDir: false,
          lib: { entry: resolve(__dirname, 'src/embed.tsx'), name: 'Bolt', formats: ['iife'], fileName: () => 'bolt.js' },
        },
      }
    : {
        plugins: [react()],
        build: {
          rollupOptions: {
            input: { sanford: resolve(__dirname, 'index.html'), mapleridge: resolve(__dirname, 'maple-ridge.html') },
          },
        },
      },
);
