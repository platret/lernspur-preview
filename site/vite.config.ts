import { defineConfig } from 'vite';
import { pages } from './build/pages';
import { pictures } from './build/pictures';
import { shell } from './build/shell';

export default defineConfig({
  appType: 'mpa',
  base: './',
  plugins: [shell(), pictures()],
  build: {
    modulePreload: { polyfill: false },
    // The copies of the app pictures get a folder of their own, so that one cache rule covers them all (see build/shell.ts).
    assetsInlineLimit: file => (file.includes('/src/pictures/') ? false : undefined),
    rollupOptions: {
      input: Object.keys(pages),
      output: { assetFileNames: asset => (/\.(?:avif|webp)$/.test(asset.names[0] ?? '') ? 'assets/pictures/[name]-[hash][extname]' : 'assets/[name]-[hash][extname]') },
    },
  },
});
