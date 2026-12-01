import { defineConfig } from 'vite';
export default defineConfig({
  server: { port: 5188 },
  build: { target: 'es2020', chunkSizeWarningLimit: 900 },
});
