import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [tailwindcss()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    minify: 'esbuild',
    lib: {
      entry: resolve(__dirname, 'src/index.js'),
      name: 'MicroPastsColourPalette',
      formats: ['es', 'umd'],
      fileName: (format) =>
        format === 'es' ? 'colour-palette.js' : 'colour-palette.umd.cjs',
    },
    rollupOptions: {
      output: {
        assetFileNames: (info) =>
          info.name?.endsWith('.css') ? 'colour-palette.css' : '[name][extname]',
      },
    },
  },
});