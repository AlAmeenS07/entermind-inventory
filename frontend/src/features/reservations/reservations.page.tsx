import { PageHeader } from '@/components/layout/page-header.component';
import { EmptyState } from '@/components/ui/empty-state.component';
import { TextLink } from '@/components/ui/text-link.component';
import { ROUTES } from '@/constants/routes.constants';

// The customer's reservations. Reserving is not built yet, so there are none to list; the real
// list (with status and countdown) replaces this with the reservations step.
export function ReservationsPage(): React.JSX.Element {
  return (
    <section className="flex flex-col gap-6">
      <PageHeader tag="Your orders" title="Reservations" />
      <EmptyState
        message="No reservations yet."
        action={<TextLink to={ROUTES.HOME}>Browse products</TextLink>}
      />
    </section>
  );
}
