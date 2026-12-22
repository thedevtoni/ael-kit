import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { themeScript } from '../src/theme/themeScript.ts';

export default defineConfig({
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'theme-script',
      transformIndexHtml: () => [{ tag: 'script', injectTo: 'head', children: themeScript }],
    },
  ],
  server: { port: 5199 },
});
