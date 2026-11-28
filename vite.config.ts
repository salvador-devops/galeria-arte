import { defineConfig } from 'vite';

export default defineConfig({
  // Rutas relativas: así funciona igual en GitHub Pages, Vercel o abriendo el build.
  base: './',
  build: {
    // también para celulares con Safari/Chrome no tan nuevos
    target: ['es2020', 'safari14', 'chrome87', 'firefox78'],
    chunkSizeWarningLimit: 2000,
  },
});
