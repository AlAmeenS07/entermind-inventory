import type { ReactNode } from 'react';

type AuthLayoutProps = {
  title: string;
  children: ReactNode;
  footer?: ReactNode;
};

// Shared frame of the sign-in and register pages: narrow, centred, title first.
export function AuthLayout({ title, children, footer }: AuthLayoutProps): React.JSX.Element {
  return (
    <main className="mx-auto flex max-w-sm flex-col gap-6 px-4 py-12">
      <p className="text-ink-muted font-semibold">Inventory Reservation</p>
      <h1 className="text-title font-semibold">{title}</h1>
      {children}
      {footer && <div className="text-ink-muted text-meta">{footer}</div>}
    </main>
  );
}
