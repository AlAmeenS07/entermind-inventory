import { PageHeader } from '@/components/layout/page-header.component';
import { useAuthStore } from '@/features/auth/auth.store';

// Placeholder: inventory management replaces it in roadmap step 13.
export function AdminHomePage(): React.JSX.Element {
  const email = useAuthStore((state) => state.user?.email);

  return (
    <section className="flex flex-col gap-6">
      <PageHeader tag="Back office" title="Inventory" />
      <p className="border-ink text-ink-muted border-2 border-dashed p-6">
        Signed in as <span className="text-ink font-mono">{email}</span> (admin). Inventory
        management lands here next.
      </p>
    </section>
  );
}
