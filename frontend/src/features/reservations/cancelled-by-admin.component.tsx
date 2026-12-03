import { formatDateTime } from '@/lib/format.util';

type CancelledByAdminProps = {
  // ISO date of the cancel, shown when there is room for it (the detail page).
  cancelledAt?: string;
};

// The customer did not do this, so it must stand out: danger red with a bar, not muted text.
// Plain text (no live region), so a list of old reservations is not read out on every load.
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
