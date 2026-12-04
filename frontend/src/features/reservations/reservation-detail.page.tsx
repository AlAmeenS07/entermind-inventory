/**
 * Reservation detail page
 *
 * One reservation: its items, and the countdown with Confirm / Cancel while it is pending.
 * The back link sits above the content, so it is the first way back on every screen size.
 */

import { useParams } from 'react-router';

import { PageHeader } from '@/components/layout/page-header.component';
import { EmptyState } from '@/components/ui/empty-state.component';
import { ErrorState } from '@/components/ui/error-state.component';
import { LoadingRows } from '@/components/ui/loading-rows.component';
import { TextLink } from '@/components/ui/text-link.component';
import { HTTP_NOT_FOUND } from '@/constants/api.constants';
import { ROUTES } from '@/constants/routes.constants';

import { ReservationItems } from './reservation-items.component';
import { ReservationSummary } from './reservation-summary.component';
import { useReservationQuery } from './use-reservation-query';

const SHORT_ID_LENGTH = 8;

export function ReservationDetailPage(): React.JSX.Element {
  const { id = '' } = useParams();
  const query = useReservationQuery(id);

  const backLink = <TextLink to={ROUTES.RESERVATIONS}>All reservations</TextLink>;

  return (
    <section className="flex flex-col gap-6">
      <div>{backLink}</div>
      <PageHeader tag={`Reservation · ${id.slice(0, SHORT_ID_LENGTH)}`} title="Your reservation" />
      {query.isPending ? (
        <LoadingRows rows={3} label="Loading reservation" />
      ) : query.isError ? (
        query.error.status === HTTP_NOT_FOUND ? (
          <EmptyState message="This reservation does not exist." action={backLink} />
        ) : (
          <ErrorState
            message={query.error.message}
            onRetry={() => void query.refetch()}
            isRetrying={query.isFetching}
          />
        )
      ) : (
        <div className="grid gap-6 lg:grid-cols-3 lg:items-start">
          <ReservationItems items={query.data.items} />
          <ReservationSummary reservation={query.data} />
        </div>
      )}
    </section>
  );
}
