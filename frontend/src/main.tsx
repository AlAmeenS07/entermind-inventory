import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import '@/styles/globals.css';

const rootElement = document.getElementById('root');

// Fail fast: without the mount point in index.html nothing can render.
if (!rootElement) {
  throw new Error('Root element #root not found in index.html');
}

// Placeholder page: replaced by the app providers and router in a later step.
createRoot(rootElement).render(
  <StrictMode>
    <main className="max-w-content mx-auto p-4">
      <h1 className="text-title font-semibold">Inventory Reservation</h1>
      <p className="text-ink-muted text-meta">Frontend scaffold with the Ink &amp; Sage theme.</p>
    </main>
  </StrictMode>,
);
