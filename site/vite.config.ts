import { defineConfig } from 'vite';
import { pages } from './build/pages';
import { shell } from './build/shell';

export default defineConfig({
  appType: 'mpa',
  base: './',
  plugins: [shell()],
  build: {
    modulePreload: { polyfill: false },
    rollupOptions: { input: Object.keys(pages) },
  },
});
