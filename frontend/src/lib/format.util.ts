const dateFormatter = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' });

// "2026-12-03T08:00:00.000Z" → "3 Dec 2026".
export function formatDate(isoDate: string): string {
  const formatted = dateFormatter.format(new Date(isoDate));
  return formatted;
}
