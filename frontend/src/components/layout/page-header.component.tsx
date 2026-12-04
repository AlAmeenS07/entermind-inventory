/**
 * Page header
 *
 * The title block every signed-in page starts with, with a small mono tag above it
 * (for example "Catalogue").
 */

type PageHeaderProps = {
  tag: string;
  title: string;
};

export function PageHeader({ tag, title }: PageHeaderProps): React.JSX.Element {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-tag text-ink-muted font-mono font-semibold tracking-widest uppercase">
        {tag}
      </p>
      <h1 className="text-title leading-tight font-black tracking-tight uppercase">{title}</h1>
    </div>
  );
}
