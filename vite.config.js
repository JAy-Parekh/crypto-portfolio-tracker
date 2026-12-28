import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    open: !process.env.NO_OPEN,
    // Requests to /api go to our own server, which holds the API key
    proxy: { '/api': 'http://127.0.0.1:4000' },
  },
  test: {
    environment: 'happy-dom',
    globals: true,
    setupFiles: './tests/setup.js',
  },
});
