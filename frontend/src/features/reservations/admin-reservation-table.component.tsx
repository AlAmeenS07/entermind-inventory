/**
 * Admin reservation table
 *
 * The admin reservations table. Non-essential columns are hidden between 640 and 1024px so the
 * table fits (ui.md). cancellingId is the reservation being cancelled, so only its button is disabled.
 */

import type { AdminReservation } from './admin-reservation.types';
import { AdminReservationRow } from './admin-reservation-row.component';

type AdminReservationTableProps = {
  reservations: AdminReservation[];
  onCancel: (reservation: AdminReservation) => void;
  cancellingId: string | null;
};

const HEADING = 'text-tag px-4 py-3 font-mono font-semibold tracking-widest uppercase';

export function AdminReservationTable({
  reservations,
  onCancel,
  cancellingId,
}: AdminReservationTableProps): React.JSX.Element {
  return (
    <div className="border-ink bg-surface shadow-hard border-2">
      <table className="w-full border-collapse max-sm:block">
        <caption className="sr-only">Reservations</caption>
        <thead className="border-ink bg-paper border-b-2 max-sm:sr-only">
          <tr>
            <th scope="col" className={`${HEADING} text-left`}>
              Customer
            </th>
            <th scope="col" className={`${HEADING} text-left`}>
              Items
            </th>
            <th scope="col" className={`${HEADING} text-left`}>
              Status
            </th>
            <th scope="col" className={`${HEADING} text-right`}>
              Total
            </th>
            <th scope="col" className={`${HEADING} text-left sm:max-lg:hidden`}>
              Reserved
            </th>
            <th scope="col" className={HEADING}>
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody className="max-sm:block">
          {reservations.map((reservation) => (
            <AdminReservationRow
              key={reservation.id}
              reservation={reservation}
              onCancel={onCancel}
              isCancelling={cancellingId === reservation.id}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
