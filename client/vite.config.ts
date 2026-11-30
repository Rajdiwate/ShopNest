import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// In development the API runs on :8000. Proxying /api and /media keeps the browser on one
// origin, so the API's httpOnly cookies just work.
const apiTarget = process.env.API_PROXY_TARGET ?? 'http://localhost:8000';
const proxy = { '/api': apiTarget, '/media': apiTarget };

export default defineConfig({
  plugins: [react()],
  // Scan every page up front: pages load lazily, and a dependency first seen mid-session would
  // make Vite re-bundle and break the chunks already in the browser.
  optimizeDeps: { entries: ['index.html', 'src/**/*.{ts,tsx}', '!src/**/*.test.{ts,tsx}'] },
  server: { port: 5173, proxy },
  preview: { port: 4173, proxy },
});
