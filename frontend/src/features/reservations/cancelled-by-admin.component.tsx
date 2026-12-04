/**
 * Cancelled by admin
 *
 * Tells the customer an admin cancelled their reservation. They did not do this themselves, so
 * it must stand out: danger red with a bar, not muted text. cancelledAt is shown where there is
 * room (the detail page). Plain text, not a live region, so a list of old reservations is not
 * read out on every load.
 */

import { formatDateTime } from '@/lib/format.util';

type CancelledByAdminProps = {
  cancelledAt?: string;
};

export function CancelledByAdmin({ cancelledAt }: CancelledByAdminProps): React.JSX.Element {
  return (
    <p className="border-danger text-danger text-meta border-l-4 pl-3 font-semibold">
      Cancelled by admin. The reserved items were released.
      {cancelledAt && (
        <span className="text-ink-muted block font-normal">{formatDateTime(cancelledAt)}</span>
      )}
    </p>
  );
}
