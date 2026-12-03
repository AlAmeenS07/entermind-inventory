import { PageHeader } from '@/components/layout/page-header.component';
import { useAuthStore } from '@/features/auth/auth.store';

// Placeholder: the product list replaces it in roadmap step 11.
export function HomePage(): React.JSX.Element {
  const email = useAuthStore((state) => state.user?.email);

  return (
    <section className="flex flex-col gap-6">
      <PageHeader tag="Catalogue" title="Products" />
      <p className="border-ink text-ink-muted border-2 border-dashed p-6">
        Signed in as <span className="text-ink font-mono">{email}</span>. The product list lands
        here next.
      </p>
    </section>
  );
}
