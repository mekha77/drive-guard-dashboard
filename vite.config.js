import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Dev only: the backend's CORS allowlist is the Vercel domain, so localhost
// requests are proxied through the dev server instead of hitting it directly.
const BACKEND = 'https://driveguard-backend-production-0faaafc1.up.railway.app';

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: BACKEND,
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
});
