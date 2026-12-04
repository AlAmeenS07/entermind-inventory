/**
 * Entry point
 *
 * Fails fast if the #root element is missing from index.html. Before rendering, the API client
 * learns how to attach and renew tokens, and the session is restored from the refresh cookie
 * (the guards wait for it instead of redirecting too early).
 */

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { AppProviders } from '@/app/app.providers';
import { connectAuthToApiClient, refreshSession } from '@/features/auth/auth.session';

import '@/styles/globals.css';

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Root element #root not found in index.html');
}

connectAuthToApiClient();
void refreshSession();

createRoot(rootElement).render(
  <StrictMode>
    <AppProviders />
  </StrictMode>,
);
