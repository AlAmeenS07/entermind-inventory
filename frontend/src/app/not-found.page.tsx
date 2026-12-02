import { Link } from 'react-router';

import { ROUTES } from '@/constants/routes.constants';

export function NotFoundPage(): React.JSX.Element {
  return (
    <main className="max-w-content mx-auto p-4">
      <h1 className="text-title font-semibold">Page not found</h1>
      <p className="text-ink-muted">The address you opened does not exist.</p>
      <Link to={ROUTES.HOME} className="text-sage underline">
        Go to the home page
      </Link>
    </main>
  );
}
