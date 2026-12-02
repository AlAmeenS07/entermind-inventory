import { fileURLToPath } from 'node:url';

import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Must match the backend's WEB_ORIGIN, otherwise CORS blocks the API calls.
const DEV_SERVER_PORT = 5173;

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: {
    port: DEV_SERVER_PORT,
    // Fail loudly instead of silently moving to another port (which would break CORS).
    strictPort: true,
  },
});
