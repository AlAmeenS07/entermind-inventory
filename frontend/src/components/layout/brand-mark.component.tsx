/**
 * Brand mark
 *
 * The text logo: a small stamped "IR" badge next to the product name. On a dark (ink)
 * background the badge turns orange so it stays visible.
 */

type BrandMarkProps = {
  onDark?: boolean;
};

export function BrandMark({ onDark = false }: BrandMarkProps): React.JSX.Element {
  const badge = onDark ? 'bg-signal text-ink' : 'bg-ink text-signal';
  return (
    <span className="inline-flex items-center gap-2 font-black tracking-tight uppercase">
      <span className={`${badge} text-tag px-1.5 py-0.5 font-mono`}>IR</span>
      Inventory Reservation
    </span>
  );
}
