"use client";

import React from "react";

import { useInView } from "@/components/monetization/motion";

/**
 * The chrome for "Post-quantum is now post-AI".
 *
 * The layout primitives — `Measure`, `Rail`, `Prose`, `Bullets` — are
 * still the AI Mode report's, because the two posts are the same kind
 * of document and the two measures are the whole look. What is
 * reimplemented here is everything that frames the content, and all of
 * it is here for one reason: the first pass came out looking like every
 * other generated page on the internet.
 *
 * The three habits that caused that, and what replaced them:
 *
 * 1. Everything in a rounded, tinted, soft-shadowed box. A box is a
 *    strong signal and spending it on every paragraph leaves nothing
 *    left for the charts. So boxes are now rationed: a figure gets one
 *    because it needs a ground, and almost nothing else does. Hairlines
 *    and whitespace do the rest of the separating, which is how print
 *    has always done it.
 *
 * 2. Nothing set large. A fourteen-figure report with no scale contrast
 *    reads as flat no matter how good the numbers are. The section
 *    marks are now numerals at 76px in the margin, and the figure
 *    labels have dropped to 11px — a 7:1 range where there used to be
 *    about 1.5:1.
 *
 * 3. A pill for every label. Capsules, chips and badges stacked up
 *    until the page was mostly chrome. Labels are now set on the
 *    baseline with a rule running out to the margin.
 */

/* ── section chrome ─────────────────────────────────────────────────── */

/**
 * The section mark: a large pale numeral in the byline rail, with the
 * report's own name for the section under it.
 *
 * It lives in the rail because the layout leaves that column empty for
 * the whole article, and seven of these down the left edge give a page
 * of charts the chapter marks it otherwise has no way to show. Below
 * `lg` the rail stacks, so the mark lands above the heading instead,
 * which is where the source PDF puts it.
 */
export function SectionMark({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <div className="flex items-baseline gap-4 lg:block">
      <span className="pq-numeral block text-[52px] lg:text-[76px]">
        {String(n).padStart(2, "0")}
      </span>
      <span className="am-kicker mt-0 block text-[rgb(var(--am-title))] lg:mt-4">{children}</span>
    </div>
  );
}

export function Heading({ children }: { children: React.ReactNode }) {
  return <h2 className="am-display text-[clamp(1.8rem,3.5vw,2.5rem)]">{children}</h2>;
}

/**
 * A label set on the baseline with a hairline running out to the right
 * margin: the way a plate is labelled in a printed report, and the
 * thing that replaced a row of pills.
 */
export function Label({ children, trailing }: { children: React.ReactNode; trailing?: string }) {
  return (
    <div className="flex items-center gap-4">
      <span className="am-capsule shrink-0">{children}</span>
      <span aria-hidden="true" className="h-px flex-1 bg-[rgb(var(--am-hair)_/_0.14)]" />
      {trailing && (
        <span className="am-kicker shrink-0 tabular-nums">{trailing}</span>
      )}
    </div>
  );
}

/* ── figures ────────────────────────────────────────────────────────── */

/**
 * A figure: a ruled label, the drawing, and a caption that reads as one
 * sentence rather than as a metadata block.
 *
 * `band` draws the panel behind the drawing. Figures already made of
 * their own parts — the six-move grid, the two comparison columns —
 * pass `band={false}`, because a panel inside a panel reads as a
 * mistake.
 *
 * `bleed` lets one figure out of the 1120px figure measure and up to
 * the full 1340px page. It is used once, deliberately: the deadline
 * chart IS the argument, and letting it run wider than everything else
 * on the page is cheaper than saying so in a sentence.
 */
export function Figure({
  n,
  label,
  caption,
  source,
  band = true,
  bleed = false,
  scrollAt,
  children,
}: {
  n: number;
  label: string;
  caption: string;
  source?: React.ReactNode;
  band?: boolean;
  bleed?: boolean;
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
    <figure ref={ref} className={`reveal ${inView ? "is-in" : ""} my-14 lg:my-[4.5rem]`}>
      <div
        className={`mx-auto w-full max-w-[var(--am-fig)] px-5 sm:px-8 ${bleed ? "pq-bleed" : ""}`}
      >
        <Label trailing={`Fig. ${n}`}>{label}</Label>

        <div className={`mt-6 ${band ? "am-panel px-5 py-7 sm:px-8 sm:py-10" : ""}`}>{drawing}</div>

        {/* The caption reads as a sentence under the plate, with the
            source trailing it in grey — not as a stack of labelled
            fields. A reader scanning for the argument should not be
            reading a bibliography. */}
        <figcaption className="mt-4 max-w-[78ch] text-[14px] leading-[1.55] text-[rgb(var(--am-body))]">
          {caption}
          {source && <span className="text-[rgb(var(--am-dim))]"> {source}</span>}
        </figcaption>
      </div>
    </figure>
  );
}

/* ── editorial set pieces ───────────────────────────────────────────── */

/**
 * A pull quote at full display size.
 *
 * The page has exactly one, and it is the one line in the whole story
 * that nobody has been able to explain. Setting it at the size of a
 * section heading is the layout agreeing with that.
 */
export function PullQuote({
  children,
  attribution,
}: {
  children: React.ReactNode;
  attribution: string;
}) {
  return (
    <figure className="border-t border-[rgb(var(--am-hair)_/_0.14)] pt-8">
      <blockquote className="am-display max-w-[20ch] text-[clamp(1.9rem,4vw,2.9rem)] leading-[1.18]">
        {children}
      </blockquote>
      <figcaption className="mt-6 text-[14px] text-[rgb(var(--am-dim))]">{attribution}</figcaption>
    </figure>
  );
}

/**
 * A row of headline numbers, ruled rather than boxed.
 *
 * This replaced four tinted cards. Four pastel rectangles say "these
 * are four cards"; four numbers at 56px on an open ground say what the
 * numbers are, which is the only thing the row is for.
 */
export function NumberRow({
  items,
}: {
  items: { value: React.ReactNode; what: string; source: string; ink: string }[];
}) {
  const [ref, inView] = useInView<HTMLDivElement>();

  return (
    <div
      ref={ref}
      className="grid border-y border-[rgb(var(--am-hair)_/_0.14)] sm:grid-cols-2 lg:grid-cols-4"
    >
      {items.map((item, i) => (
        <div
          key={item.source + i}
          className={`reveal ${inView ? "is-in" : ""} border-[rgb(var(--am-hair)_/_0.1)] py-7 pr-6 [&:not(:last-child)]:border-b sm:[&:nth-child(-n+2)]:border-b lg:border-b-0 lg:[&:nth-child(-n+2)]:border-b-0 ${
            i === 0 ? "" : "sm:[&:nth-child(odd)]:border-l lg:border-l"
          } ${i === 0 ? "" : "lg:pl-7"}`}
          style={{ transitionDelay: `${i * 70}ms` }}
        >
          <span
            className="block text-[clamp(2.6rem,4.4vw,3.4rem)] font-semibold leading-[0.95] tracking-[-0.035em]"
            style={{ color: item.ink }}
          >
            {item.value}
          </span>
          <p className="mt-4 max-w-[26ch] text-[14.5px] leading-[1.45] text-[rgb(var(--am-body))]">
            {item.what}
          </p>
          <p className="mt-3 text-[11.5px] text-[rgb(var(--am-dim))]">{item.source}</p>
        </div>
      ))}
    </div>
  );
}

/**
 * The one warning on the page, ruled in amber rather than filled.
 *
 * It is a caveat about the evidence, not a finding from it, so it gets
 * its own colour — but a filled amber panel on a page that has just
 * had every other filled panel taken out would read as the loudest
 * thing on it, which it is not.
 */
export function Aside({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border-l-2 border-[rgb(var(--am-amber))] py-1 pl-6">
      <h3 className="text-[16px] font-semibold tracking-[-0.015em] text-[rgb(var(--am-amber))]">
        {title}
      </h3>
      <div className="mt-3 space-y-3 text-[16px] leading-[1.58] text-[rgb(var(--am-body))]">
        {children}
      </div>
    </div>
  );
}

/* ── tables ─────────────────────────────────────────────────────────── */

/**
 * A table in the report's key: a ruled header in small mono caps,
 * hairline rows, no fill. It scrolls sideways on a narrow screen rather
 * than wrapping every cell to two words.
 */
export function Table({
  head,
  rows,
  minWidth = 720,
}: {
  head: string[];
  rows: React.ReactNode[][];
  minWidth?: number;
}) {
  return (
    <div className="-mx-5 overflow-x-auto px-5 sm:-mx-8 sm:px-8">
      <table className="w-full border-collapse text-left" style={{ minWidth }}>
        <thead>
          <tr className="border-b border-[rgb(var(--am-hair)_/_0.35)]">
            {head.map((cell, i) => (
              <th
                key={i}
                scope="col"
                className="pb-3 pr-6 align-bottom font-mono text-[10.5px] font-semibold uppercase leading-[1.3] tracking-[0.14em] text-[rgb(var(--am-dim))] last:pr-0"
              >
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, r) => (
            <tr key={r} className="border-b border-[rgb(var(--am-hair)_/_0.09)]">
              {row.map((cell, c) => (
                <td
                  key={c}
                  className={`py-4 pr-6 align-top text-[14.5px] leading-[1.5] last:pr-0 ${
                    c === 0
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
