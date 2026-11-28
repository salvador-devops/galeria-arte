import { defineConfig } from 'vite';

export default defineConfig({
  // Rutas relativas: así funciona igual en GitHub Pages, Vercel o abriendo el build.
  base: './',
  build: {
    chunkSizeWarningLimit: 2000,
  },
});
