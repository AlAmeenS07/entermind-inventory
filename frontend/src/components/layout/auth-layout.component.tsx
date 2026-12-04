/**
 * Auth layout
 *
 * The shared frame of the sign-in and register pages: a bold poster panel, and the form as a
 * label card.
 * - tag: a small mono line above the title, like a field on a shipping label.
 * - headline: two lines; the second is printed as an inverted stamp.
 * - tone: signal (orange) for customer pages, ink (black) for admin pages.
 */

import type { ReactNode } from 'react';

import { BrandMark } from './brand-mark.component';

export type AuthPanelPoint = { label: string; text: string };
export type AuthPanelTone = 'signal' | 'ink';

type AuthLayoutProps = {
  tag: string;
  title: string;
  headline: readonly [string, string];
  points: readonly AuthPanelPoint[];
  tone: AuthPanelTone;
  children: ReactNode;
  footer?: ReactNode;
};

const PANEL_CLASSES: Record<AuthPanelTone, { panel: string; stamp: string; muted: string }> = {
  signal: { panel: 'bg-signal text-ink', stamp: 'bg-ink text-signal', muted: 'text-ink' },
  ink: { panel: 'bg-ink text-paper', stamp: 'bg-signal text-ink', muted: 'text-paper' },
};

export function AuthLayout({
  tag,
  title,
  headline,
  points,
  tone,
  children,
  footer,
}: AuthLayoutProps): React.JSX.Element {
  const classes = PANEL_CLASSES[tone];

  return (
    <div className="flex min-h-screen flex-col lg:grid lg:grid-cols-2">
      <aside
        className={`${classes.panel} border-ink flex flex-col gap-10 border-b-2 p-6 sm:p-10 lg:border-r-2 lg:border-b-0 lg:p-14`}
      >
        <BrandMark onDark={tone === 'ink'} />
        <p className="text-display leading-none font-black tracking-tight uppercase lg:mt-auto">
          {headline[0]}
          <br />
          <span className={`${classes.stamp} mt-2 inline-block px-3 py-1`}>{headline[1]}</span>
        </p>
        <ol className="hidden gap-6 sm:grid sm:grid-cols-3">
          {points.map((point, index) => (
            <li key={point.label} className="border-t-2 border-current pt-3">
              <span className="text-title block font-mono leading-none font-black">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="text-tag mt-2 block font-mono font-semibold tracking-widest uppercase">
                {point.label}
              </span>
              <span className={`${classes.muted} text-meta mt-1 block`}>{point.text}</span>
            </li>
          ))}
        </ol>
      </aside>

      <main className="flex flex-1 items-start justify-center px-4 py-10 sm:px-8 lg:items-center">
        <div className="flex w-full max-w-sm flex-col gap-6">
          <div className="flex flex-col gap-2">
            <p className="text-tag text-ink-muted font-mono font-semibold tracking-widest uppercase">
              {tag}
            </p>
            <h1 className="text-title leading-tight font-black tracking-tight uppercase">
              {title}
            </h1>
          </div>
          <div className="border-ink bg-surface shadow-hard border-2">
            <div className="hazard-tape border-ink h-2 border-b-2" aria-hidden="true" />
            <div className="p-5 sm:p-6">{children}</div>
          </div>
          {footer && <div className="text-meta">{footer}</div>}
        </div>
      </main>
    </div>
  );
}
