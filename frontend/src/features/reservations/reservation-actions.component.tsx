/**
 * Reservation actions
 *
 * Confirm (the purchase) or Cancel (asks first). Shown only while the reservation is pending.
 */

import { useState } from 'react';

import { Button } from '@/components/ui/button.component';
import { ConfirmDialog } from '@/components/ui/confirm-dialog.component';
import { Notice } from '@/components/ui/notice.component';

import { useCancelReservationMutation } from './use-cancel-reservation-mutation';
import { useCompleteReservationMutation } from './use-complete-reservation-mutation';

type ReservationActionsProps = {
  reservationId: string;
};

export function ReservationActions({ reservationId }: ReservationActionsProps): React.JSX.Element {
  const completeMutation = useCompleteReservationMutation();
  const cancelMutation = useCancelReservationMutation();
  const [confirmCancel, setConfirmCancel] = useState(false);

  const isBusy = completeMutation.isPending || cancelMutation.isPending;
  const error = completeMutation.error ?? cancelMutation.error;

  const complete = (): void => {
    cancelMutation.reset();
    completeMutation.mutate(reservationId);
  };

  const cancel = (): void => {
    completeMutation.reset();
    cancelMutation.mutate(reservationId, { onSettled: () => setConfirmCancel(false) });
  };

  return (
    <div className="flex flex-col gap-3">
      <Button onClick={complete} disabled={isBusy}>
        {completeMutation.isPending ? 'Confirming…' : 'Confirm reservation'}
      </Button>
      <Button variant="secondary" onClick={() => setConfirmCancel(true)} disabled={isBusy}>
        Cancel reservation
      </Button>
      <Notice notice={error ? { tone: 'error', text: error.message } : null} />
      <ConfirmDialog
        open={confirmCancel}
        title="Cancel this reservation?"
        message="The items go back on the shelf, and other customers can reserve them."
        confirmLabel="Cancel reservation"
        cancelLabel="Keep it"
        pendingLabel="Cancelling…"
        isPending={cancelMutation.isPending}
        onConfirm={cancel}
        onCancel={() => setConfirmCancel(false)}
      />
    </div>
  );
}
