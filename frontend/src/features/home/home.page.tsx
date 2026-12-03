import { useAuthStore } from '@/features/auth/auth.store';

// Placeholder: the product list replaces it in roadmap step 11.
export function HomePage(): React.JSX.Element {
  const email = useAuthStore((state) => state.user?.email);

  return (
    <section className="flex flex-col gap-2">
      <h1 className="text-title font-semibold">Products</h1>
      <p className="text-ink-muted">Signed in as {email}. The product list will appear here.</p>
    </section>
  );
}
