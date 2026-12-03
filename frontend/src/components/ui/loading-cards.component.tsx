type LoadingCardsProps = {
  // How many placeholder cards to show.
  cards: number;
  // Short text for screen readers, e.g. "Loading products".
  label: string;
};

// Skeleton cards shaped like a card grid that is loading (ui.md: no full-page spinners).
export function LoadingCards({ cards, label }: LoadingCardsProps): React.JSX.Element {
  return (
    <div role="status" aria-label={label} className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: cards }, (_, index) => (
        <div
          // Placeholders are identical and never reorder, so the index is a stable key.
          // biome-ignore lint/suspicious/noArrayIndexKey: static placeholder list.
          key={index}
          className="border-ink bg-surface flex h-44 flex-col gap-3 border-2 p-5"
        >
          <span className="bg-line h-5 w-2/3 animate-pulse motion-reduce:animate-none" />
          <span className="bg-line h-4 w-full animate-pulse motion-reduce:animate-none" />
          <span className="bg-line mt-auto h-6 w-1/3 animate-pulse motion-reduce:animate-none" />
        </div>
      ))}
    </div>
  );
}
