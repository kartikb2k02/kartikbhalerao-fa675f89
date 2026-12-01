"use client";

import React from "react";

import { useInView } from "@/components/monetization/motion";

/**
 * Shared parts for "How to rank in Google AI Mode".
 *
 * The page copies the layout of a Rebellions engineering write-up, and
 * that layout is really one idea: there are two measures, not one.
 *
 * `Measure` is the page — 1340px, what the masthead and the hero fill.
 * `Rail` splits it 5:8, putting the byline in a narrow left column and
 * the argument in a wider right one. `FigureBlock` then ignores both and
 * centres itself in a third measure of 1120px, which lands it to the
 * LEFT of the text it explains and lets it run wider at the same time.
 *
 * That offset is the whole look. Prose stays at a readable measure
 * without the figures being trapped inside it.
 */

/** The page measure: everything that is not a figure sits in this. */
export function Measure({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`mx-auto w-full max-w-[var(--am-wide)] px-5 sm:px-8 ${className}`}>
      {children}
    </div>
  );
}

/**
 * The masthead split: byline rail left, argument right. Below `lg` the
 * rail stacks above the text, because a 5-column rail at 420px wide is
 * just a cramped paragraph.
 */
export function Rail({
  aside,
  children,
  className = "",
}: {
  aside?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`grid gap-y-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] lg:gap-x-14 ${className}`}
    >
      <div>{aside}</div>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

/**
 * A run of body copy, in the right-hand column only. The measure is
 * deliberately wide — the reference runs about 80 characters — because
 * the column is already offset and a narrow one inside it would leave a
 * channel of empty page down the middle.
 */
export function Prose({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`space-y-5 text-[17.5px] leading-[1.62] tracking-[-0.011em] text-[rgb(var(--am-body))] ${className}`}
    >
      {children}
    </div>
  );
}

/** A numbered section heading, the number set in the one accent. */
export function Heading({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <h2 className="am-display text-[clamp(1.65rem,3.1vw,2.15rem)]">
      <span className="mr-3 font-medium text-[rgb(var(--am-blue-lit))] tabular-nums">{n}.</span>
      {children}
    </h2>
  );
}

/** A bulleted list in the argument column. Markers are drawn rather than
 *  listed, so the hanging indent lines up with the prose above it. */
export function Bullets({ items }: { items: React.ReactNode[] }) {
  return (
    <ul className="space-y-3.5">
      {items.map((item, i) => (
        <li
          key={i}
          className="relative pl-6 text-[17.5px] leading-[1.62] tracking-[-0.011em] text-[rgb(var(--am-body))]"
        >
          <span
            aria-hidden="true"
            className="absolute left-0 top-[0.62em] h-[5px] w-[5px] rounded-full bg-[rgb(var(--am-blue-lit))]"
          />
          {item}
        </li>
      ))}
    </ul>
  );
}

/** The report's running joke: one italic aside closing each section. It
 *  is set apart rather than styled up, because it is a joke and not a
 *  finding. */
export function SideNote({ children }: { children: React.ReactNode }) {
  return (
    <p className="border-l border-[rgb(var(--am-hair)_/_0.14)] py-1 pl-5 text-[16.5px] italic leading-[1.6] tracking-[-0.011em] text-[rgb(var(--am-dim))]">
      {children}
    </p>
  );
}

/** Anything the argument turns on, set in the title colour so a number
 *  survives the muted body text around it. */
export function B({ children }: { children: React.ReactNode }) {
  return <strong className="font-semibold text-[rgb(var(--am-title))]">{children}</strong>;
}

/** Outbound citation. Underlined in the accent, which is the only link
 *  colour the page has. */
export function Src({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-[rgb(var(--am-blue-lit))] underline decoration-[rgb(var(--am-blue-lit)_/_0.4)] underline-offset-[3px] transition-colors hover:decoration-[rgb(var(--am-blue-lit))]"
    >
      {children}
    </a>
  );
}

/**
 * A figure: the capsule label, the drawing in its own 1120px band, and
 * the "Figure n:" caption back in the argument column.
 *
 * `band` draws the panel behind the drawing. A few figures are already
 * made of panels — the case-study grid, the comparison pairs — and a
 * panel inside a panel reads as a mistake, so those pass `band={false}`.
 */
export function FigureBlock({
  n,
  label,
  caption,
  source,
  band = true,
  scrollAt,
  children,
}: {
  n: number;
  label: string;
  caption: string;
  source?: React.ReactNode;
  band?: boolean;
  /** Floor width for a drawing that cannot shrink honestly. Below it the
   *  figure scrolls sideways rather than shrinking its labels to 7px. */
  scrollAt?: number;
  children: React.ReactNode;
}) {
  const [ref, inView] = useInView<HTMLElement>();

  const drawing = scrollAt ? (
    <div className="-mx-5 overflow-x-auto px-5 sm:-mx-7 sm:px-7">
      <div style={{ minWidth: scrollAt }}>{children}</div>
    </div>
  ) : (
    children
  );

  return (
    <figure ref={ref} className={`reveal ${inView ? "is-in" : ""} my-16 lg:my-24`}>
      <div className="mx-auto w-full max-w-[var(--am-fig)] px-5 sm:px-8">
        <span className="am-capsule">{label}</span>

        <div className={`mt-8 ${band ? "am-panel px-5 py-7 sm:px-7 sm:py-9" : ""}`}>{drawing}</div>

        {source && (
          <p className="mt-4 text-[13px] leading-[1.5] text-[rgb(var(--am-dim))]">{source}</p>
        )}
      </div>

      {/* The caption returns to the argument column, so a reader scanning
          the text finds the figure numbers where the prose is. */}
      <Measure className="mt-10">
        <Rail>
          <figcaption className="text-[15px] tracking-[-0.01em] text-[rgb(var(--am-dim))]">
            Figure {n}: {caption}
          </figcaption>
        </Rail>
      </Measure>
    </figure>
  );
}

/** A figure's own sub-panel: used when a figure holds two drawings, or a
 *  grid of them, each needing its own ground. */
export function Panel({
  title,
  source,
  children,
  className = "",
}: {
  title?: string;
  source?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`am-panel flex flex-col px-5 py-6 sm:px-6 ${className}`}>
      {title && (
        <h3 className="mb-6 text-[15px] font-semibold tracking-[-0.01em] text-[rgb(var(--am-title))]">
          {title}
        </h3>
      )}
      {/* Centred in whatever height the row's tallest panel sets, so a
          short chart beside a tall one does not sit on its own ceiling. */}
      <div className="flex flex-1 flex-col justify-center">{children}</div>
      {source && (
        <p className="mt-5 text-[12.5px] leading-[1.45] text-[rgb(var(--am-dim))]">{source}</p>
      )}
    </div>
  );
}

/** The one callout on the page, in amber rather than the accent: it is a
 *  warning about the data, not a finding from it. */
export function Caution({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-[20px] border border-[rgb(var(--am-amber)_/_0.35)] bg-[rgb(var(--am-amber)_/_0.07)] px-5 py-6 sm:px-6">
      <h3 className="text-[16px] font-semibold tracking-[-0.01em] text-[rgb(var(--am-title))]">
        {title}
      </h3>
      <div className="mt-3 space-y-3 text-[15px] leading-[1.58] text-[rgb(var(--am-body))]">
        {children}
      </div>
    </div>
  );
}

/**
 * A table, scrolling sideways on a narrow screen rather than wrapping
 * every cell to two words. The header row is the accent at low alpha;
 * the rows are separated by hairlines and nothing else.
 */
export function Table({
  head,
  rows,
  emphasis,
  minWidth = 720,
}: {
  head: string[];
  rows: React.ReactNode[][];
  /** Index of the column the table exists to argue for. It takes the
   *  solid accent in the header and the title colour in the body. */
  emphasis?: number;
  minWidth?: number;
}) {
  return (
    <div className="-mx-5 overflow-x-auto px-5 sm:-mx-7 sm:px-7">
      <table className="w-full border-collapse text-left" style={{ minWidth }}>
        <thead>
          <tr>
            {head.map((cell, i) => (
              <th
                key={i}
                scope="col"
                className={`px-4 py-3 align-bottom text-[12px] font-semibold uppercase tracking-[0.07em] first:pl-0 ${
                  emphasis === i
                    ? "rounded-t-[8px] bg-[rgb(var(--am-blue))] text-white"
                    : "bg-[rgb(var(--am-blue)_/_0.08)] text-[rgb(var(--am-blue-lit))] first:bg-transparent"
                }`}
              >
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, r) => (
            <tr key={r} className="border-t border-[rgb(var(--am-hair)_/_0.09)]">
              {row.map((cell, c) => (
                <td
                  key={c}
                  className={`px-4 py-4 align-top text-[14.5px] leading-[1.5] first:pl-0 ${
                    c === 0
                      ? "font-semibold text-[rgb(var(--am-title))]"
                      : emphasis === c
                        ? "font-semibold text-[rgb(var(--am-title))]"
                        : "text-[rgb(var(--am-body))]"
                  }`}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
