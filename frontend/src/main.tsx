import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

const rootElement = document.getElementById('root');

// Fail fast: without the mount point in index.html nothing can render.
if (!rootElement) {
  throw new Error('Root element #root not found in index.html');
}

// Placeholder page: replaced by the app providers and router in a later step.
createRoot(rootElement).render(
  <StrictMode>
    <h1>Inventory Reservation</h1>
  </StrictMode>,
);
