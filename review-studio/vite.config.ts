import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  plugins: [react()],
  publicDir: false,
  server: { host: '127.0.0.1', port: 4316, proxy: { '/api': 'http://127.0.0.1:4317' } },
  build: { outDir: 'dist/client', emptyOutDir: true },
});
