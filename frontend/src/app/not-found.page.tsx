/**
 * Not-found page
 *
 * Shown for any URL the router does not know.
 */

import { TextLink } from '@/components/ui/text-link.component';
import { ROUTES } from '@/constants/routes.constants';

export function NotFoundPage(): React.JSX.Element {
  return (
    <main className="max-w-content mx-auto flex min-h-screen flex-col justify-center gap-4 px-4">
      <p className="text-display leading-none font-black">
        <span className="bg-ink text-signal px-3 font-mono">404</span>
      </p>
      <h1 className="text-title font-black tracking-tight uppercase">This shelf is empty</h1>
      <p className="text-ink-muted">The address you opened does not exist.</p>
      <TextLink to={ROUTES.HOME} className="self-start">
        Back to the home page
      </TextLink>
    </main>
  );
}
