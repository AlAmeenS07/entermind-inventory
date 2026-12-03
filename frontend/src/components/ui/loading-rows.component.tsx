type LoadingRowsProps = {
  // How many placeholder rows to show.
  rows: number;
  // Short text for screen readers, e.g. "Loading products".
  label: string;
};

// Skeleton rows shaped like the list that is loading (ui.md: no full-page spinners).
export function LoadingRows({ rows, label }: LoadingRowsProps): React.JSX.Element {
  return (
    <div role="status" aria-label={label} className="border-ink bg-surface border-2">
      {Array.from({ length: rows }, (_, index) => (
        <div
          // Placeholders are identical and never reorder, so the index is a stable key.
          // biome-ignore lint/suspicious/noArrayIndexKey: static placeholder list.
          key={index}
          className="border-line flex items-center gap-4 border-b p-4 last:border-b-0"
        >
          <span className="bg-line h-4 w-1/3 animate-pulse motion-reduce:animate-none" />
          <span className="bg-line ml-auto h-4 w-1/6 animate-pulse motion-reduce:animate-none" />
        </div>
      ))}
    </div>
  );
}
