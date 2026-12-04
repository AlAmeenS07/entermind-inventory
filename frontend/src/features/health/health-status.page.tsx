/**
 * Health status page
 *
 * Shows whether the API is reachable. aria-live makes screen readers announce the status when
 * it changes.
 */

import { useHealthQuery } from './use-health-query';

export function HealthStatusPage(): React.JSX.Element {
  const { data, error, isPending, isFetching, refetch } = useHealthQuery();

  return (
    <main className="max-w-content mx-auto p-4">
      <h1 className="text-title font-semibold">Inventory Reservation</h1>

      <section aria-live="polite" className="mt-4">
        {isPending && <p className="text-ink-muted">Checking the API…</p>}

        {error && (
          <div>
            <p className="text-danger">API unavailable: {error.message}</p>
            <button
              type="button"
              onClick={() => void refetch()}
              disabled={isFetching}
              className="rounded-control bg-sage text-surface mt-2 min-h-11 px-4 font-semibold disabled:opacity-60"
            >
              {isFetching ? 'Checking…' : 'Try again'}
            </button>
          </div>
        )}

        {data && (
          <p>
            API: <span className="font-semibold">up</span> · Database:{' '}
            <span className="font-semibold">{data.database}</span>
          </p>
        )}
      </section>
    </main>
  );
}
