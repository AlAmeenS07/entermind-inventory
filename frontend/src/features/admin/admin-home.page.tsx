import { useAuthStore } from '@/features/auth/auth.store';

// Placeholder: inventory management replaces it in roadmap step 13.
export function AdminHomePage(): React.JSX.Element {
  const email = useAuthStore((state) => state.user?.email);

  return (
    <section className="flex flex-col gap-2">
      <h1 className="text-title font-semibold">Admin</h1>
      <p className="text-ink-muted">
        Signed in as {email} (admin). Inventory management will appear here.
      </p>
    </section>
  );
}
