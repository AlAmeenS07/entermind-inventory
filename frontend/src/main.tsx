import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { AppProviders } from '@/app/app.providers';
import { connectAuthToApiClient, refreshSession } from '@/features/auth/auth.session';

import '@/styles/globals.css';

const rootElement = document.getElementById('root');

// Fail fast: without the mount point in index.html nothing can render.
if (!rootElement) {
  throw new Error('Root element #root not found in index.html');
}

// Before rendering: the API client learns how to attach and renew tokens, and the session is
// restored from the refresh cookie (guards wait for it instead of redirecting too early).
connectAuthToApiClient();
void refreshSession();

createRoot(rootElement).render(
  <StrictMode>
    <AppProviders />
  </StrictMode>,
);
