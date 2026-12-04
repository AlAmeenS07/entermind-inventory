/**
 * Format utils
 *
 * Dates and countdowns for display, in the browser's time zone:
 * - formatDate: "3 Dec 2026". formatDateTime: "3 Dec 2026, 6:00 pm".
 * - formatCountdown: 522000 ms becomes "08:42". It rounds up, so "00:00" appears only when the
 *   time is really up.
 */

const dateFormatter = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' });

export function formatDate(isoDate: string): string {
  const formatted = dateFormatter.format(new Date(isoDate));
  return formatted;
}

const dateTimeFormatter = new Intl.DateTimeFormat('en-IN', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

export function formatDateTime(isoDate: string): string {
  const formatted = dateTimeFormatter.format(new Date(isoDate));
  return formatted;
}

const MS_PER_SECOND = 1000;
const SECONDS_PER_MINUTE = 60;

export function formatCountdown(msLeft: number): string {
  const totalSeconds = Math.ceil(msLeft / MS_PER_SECOND);
  const minutes = String(Math.floor(totalSeconds / SECONDS_PER_MINUTE)).padStart(2, '0');
  const seconds = String(totalSeconds % SECONDS_PER_MINUTE).padStart(2, '0');
  const formatted = `${minutes}:${seconds}`;
  return formatted;
}
