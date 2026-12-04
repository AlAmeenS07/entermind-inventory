/**
 * Vite config
 *
 * - The '@' alias points to /src (resolved by Vite, so no Node APIs are needed here).
 * - The dev server port must match the backend's WEB_ORIGIN, otherwise CORS blocks the API
 *   calls. strictPort fails loudly instead of silently moving to another port.
 */

import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const DEV_SERVER_PORT = 5173;

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': '/src' },
  },
  server: {
    port: DEV_SERVER_PORT,
    strictPort: true,
  },
});
