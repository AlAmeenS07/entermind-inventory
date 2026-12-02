import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { AppProviders } from '@/app/app.providers';

import '@/styles/globals.css';

const rootElement = document.getElementById('root');

// Fail fast: without the mount point in index.html nothing can render.
if (!rootElement) {
  throw new Error('Root element #root not found in index.html');
}

createRoot(rootElement).render(
  <StrictMode>
    <AppProviders />
  </StrictMode>,
);
