import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    // three.js lives in its own lazy-loaded chunk (src/cup.js), loaded only near the coffee section
    chunkSizeWarningLimit: 700,
  },
});
