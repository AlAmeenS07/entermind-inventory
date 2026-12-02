import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Must match the backend's WEB_ORIGIN, otherwise CORS blocks the API calls.
const DEV_SERVER_PORT = 5173;

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    // '/src' is resolved from the project root by Vite, so no Node APIs (or @types/node) are needed here.
    alias: { '@': '/src' },
  },
  server: {
    port: DEV_SERVER_PORT,
    // Fail loudly instead of silently moving to another port (which would break CORS).
    strictPort: true,
  },
});
