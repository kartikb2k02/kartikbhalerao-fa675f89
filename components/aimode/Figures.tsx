"use client";

import React from "react";

import { useInView } from "@/components/monetization/motion";

/**
 * The drawings in "How to rank in Google AI Mode".
 *
 * They arrived as flat charts inside a five-page PDF. They are rebuilt
 * as markup and SVG because a white plate punches a hole in a page this
 * dark, because a chart that is text can be selected and read aloud,
 * and because the labels in them should be the page's own type.
 *
 * Every number, label and footnote is carried over from the report
 * unchanged. Only the drawing is new.
 *
 * Four tones, and holding the line on them is what keeps forty bars
 * legible: `blue` is the value the figure exists to make, `pale` is the
 * thing it is being compared against, `navy` is a third term in a
 * sequence, and `grey` is context that is not part of the argument.
 */

type Tone = "blue" | "pale" | "navy" | "grey";

const FILL: Record<Tone, string> = {
  blue: "rgb(var(--am-blue))",
  pale: "rgb(var(--am-blue-pale))",
  navy: "rgb(var(--am-navy))",
  // A solid rather than a tint: a grey bar has to read as a bar on
  // white and on near-black, and one alpha cannot do both, so the token
  // itself flips with the theme.
  grey: "rgb(var(--am-grey))",
};

/** Ink for a value label sitting outside its bar. */
const INK: Record<Tone, string> = {
  blue: "rgb(var(--am-blue-lit))",
  pale: "rgb(var(--am-title))",
  navy: "rgb(var(--am-title))",
  grey: "rgb(var(--am-dim))",
};

type Datum = {
  label: string;
  /** Second line under the label: the source, the date, the caveat. */
  sub?: string;
  /** What the bar is drawn to. */
  value: number;
  /** What is printed on it, when that differs from the number. */
  display?: string;
  tone?: Tone;
};

/* ── vertical bars ──────────────────────────────────────────────────── */

/**
 * A column chart. Bars rest at their real height and only drop to zero
 * on the first frame after the figure is seen, so the server-rendered
 * HTML carries the finished chart.
 */
export function VBars({
  data,
  max,
  height = 210,
  gridlines,
  barWidth = 140,
}: {
  data: Datum[];
  max?: number;
  height?: number;
  /** Values to rule faint lines at, for a chart read against a scale
   *  rather than against the bar beside it. */
  gridlines?: number[];
  barWidth?: number;
}) {
  const [ref, inView] = useInView<HTMLDivElement>();
  const ceiling = max ?? Math.max(...data.map((d) => d.value)) * 1.18;

  return (
    <div ref={ref}>
      <div className="relative flex items-end gap-4" style={{ height }}>
        {gridlines?.map((g) => (
          <div
            key={g}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 flex items-center gap-2"
            style={{ bottom: `${(g / ceiling) * 100}%` }}
          >
            <span className="w-9 shrink-0 text-right text-[11px] tabular-nums text-[rgb(var(--am-dim))]">
              {g}%
            </span>
            <span className="h-px flex-1 bg-[rgb(var(--am-hair)_/_0.08)]" />
          </div>
        ))}

        {gridlines && <span aria-hidden="true" className="w-9 shrink-0" />}

        {/* Each column takes an equal share of the panel and the bar is
            centred in it under a cap, so three bars spread across the
            width instead of huddling at the left of it. */}
        {data.map((d) => {
          const tone = d.tone ?? "blue";
          return (
            <div key={d.label} className="flex h-full flex-1 flex-col justify-end">
              <span
                className="mb-2 text-center text-[21px] font-bold tabular-nums tracking-[-0.02em]"
                style={{ color: INK[tone] }}
              >
                {d.display ?? d.value}
              </span>
              <div
                className="am-grow mx-auto w-full rounded-t-[5px]"
                style={{
                  background: FILL[tone],
                  maxWidth: barWidth,
                  height: inView ? `${(d.value / ceiling) * 100}%` : 0,
                }}
              />
            </div>
          );
        })}
      </div>

      <div className="mt-3 flex gap-4 border-t border-[rgb(var(--am-hair)_/_0.1)] pt-3">
        {gridlines && <span aria-hidden="true" className="w-9 shrink-0" />}
        {data.map((d) => (
          <div key={d.label} className="flex-1 text-center">
            <span className="block text-[13px] leading-tight text-[rgb(var(--am-body))]">
              {d.label}
            </span>
            {d.sub && (
              <span className="mt-1 block text-[11.5px] text-[rgb(var(--am-dim))]">{d.sub}</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── horizontal bars ────────────────────────────────────────────────── */

/** A bar chart read left to right, for labels too long to sit under a
 *  column. `labelWidth` is fixed so the bars share a baseline. */
export function HBars({
  data,
  max,
  labelWidth = 170,
  barHeight = 22,
}: {
  data: Datum[];
  max?: number;
  labelWidth?: number;
  barHeight?: number;
}) {
  const [ref, inView] = useInView<HTMLDivElement>();
  const ceiling = max ?? Math.max(...data.map((d) => d.value));

  return (
    <div ref={ref} className="space-y-3">
      {data.map((d) => {
        const tone = d.tone ?? "blue";
        return (
          <div key={d.label} className="flex items-center gap-4">
            <span
              className="shrink-0 text-[13.5px] leading-tight text-[rgb(var(--am-body))]"
              style={{ width: labelWidth }}
            >
              {d.label}
              {d.sub && (
                <span className="block text-[11.5px] text-[rgb(var(--am-dim))]">{d.sub}</span>
              )}
            </span>

            <div className="flex min-w-0 flex-1 items-center gap-3">
              <div
                className="am-run rounded-[4px]"
                style={{
                  background: FILL[tone],
                  height: barHeight,
                  width: inView ? `${Math.max((d.value / ceiling) * 100, 1.5)}%` : 0,
                }}
              />
              <span
                className="shrink-0 text-[14px] font-semibold tabular-nums"
                style={{ color: INK[tone] }}
              >
                {d.display ?? d.value}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ── 01 · citation overlap and reach ────────────────────────────────── */

export function CitationOverlap() {
  return (
    <VBars
      gridlines={[20, 40, 60]}
      max={88}
      data={[
        { label: "AI Overviews, Jul 2025", sub: "Ahrefs", value: 76, display: "76%", tone: "pale" },
        { label: "AI Overviews, Mar 2026", sub: "Ahrefs", value: 38, display: "38%", tone: "blue" },
        { label: "AI Mode, Feb 2026", sub: "Moz", value: 12, display: "12%", tone: "navy" },
      ]}
    />
  );
}

/** Two counts that measure different things, so they are drawn as two
 *  charts sharing a panel rather than four bars sharing an axis. */
export function AiModeReach() {
  return (
    <div className="grid gap-10 sm:grid-cols-2">
      <div>
        <h4 className="am-kicker mb-5">Monthly visits (Similarweb)</h4>
        <VBars
          height={180}
          data={[
            { label: "Jun 2025", value: 126, display: "126M", tone: "pale" },
            { label: "May 2026", value: 279, display: "279M", tone: "blue" },
          ]}
        />
      </div>

      <div className="sm:border-l sm:border-[rgb(var(--am-hair)_/_0.1)] sm:pl-10">
        <h4 className="am-kicker mb-5">Monthly users (Google)</h4>
        <VBars
          height={180}
          data={[
            { label: "2025*", value: 100, display: "100M+", tone: "pale" },
            { label: "May 2026", value: 1000, display: "1B+", tone: "navy" },
          ]}
        />
      </div>
    </div>
  );
}

/* ── 02 · query fan-out ─────────────────────────────────────────────── */

const FANOUT = [
  "CRM pricing per user in INR",
  "Free CRM plans for small teams",
  "CRMs with GST invoicing",
  "CRM with WhatsApp integration",
  "Reviews from Indian startups",
];

/**
 * One prompt splitting into the searches Google runs behind it. Drawn
 * rather than listed, because the point is the shape: one question in,
 * five on the other side, all of them answerable by one page.
 */
export function FanOut() {
  const [ref, inView] = useInView<HTMLDivElement>();

  // Five curves from a single port on the prompt card out to the rows.
  const rows = FANOUT.map((_, i) => 44 + i * 62);
  const originY = 44 + (FANOUT.length - 1) * 31;

  return (
    <div ref={ref}>
    <svg
      viewBox="0 0 820 340"
      className="w-full"
      role="img"
      aria-label="One AI Mode question fanning out into five related searches"
    >
      <title>Query fan-out: one question becomes five searches</title>

      {rows.map((y, i) => (
        <path
          key={i}
          d={`M 318 ${originY} C 370 ${originY}, 372 ${y + 18}, 424 ${y + 18}`}
          fill="none"
          stroke="rgb(var(--am-blue-lit))"
          strokeWidth="1.6"
          strokeLinecap="round"
          opacity={inView ? 0.85 : 0}
          style={{ transition: `opacity 500ms ${160 + i * 90}ms linear` }}
        />
      ))}

      {rows.map((y, i) => (
        <path
          key={`head-${i}`}
          d={`M 418 ${y + 12} L 430 ${y + 18} L 418 ${y + 24} Z`}
          fill="rgb(var(--am-blue-lit))"
          opacity={inView ? 0.95 : 0}
          style={{ transition: `opacity 500ms ${200 + i * 90}ms linear` }}
        />
      ))}

      {/* The prompt. The one solid shape in the drawing, because it is
          the one thing the user actually typed. */}
      <g>
        <rect
          x="20"
          y={originY - 48}
          width="298"
          height="96"
          rx="16"
          fill="rgb(var(--am-blue))"
        />
        <text x="42" y={originY - 20} fill="rgb(255 255 255 / 0.72)" fontSize="11.5" letterSpacing="1.4">
          USER ASKS AI MODE
        </text>
        <text x="42" y={originY + 4} fill="#fff" fontSize="16.5" fontWeight="600">
          &ldquo;Best CRM for a 10-person
        </text>
        <text x="42" y={originY + 28} fill="#fff" fontSize="16.5" fontWeight="600">
          startup in India?&rdquo;
        </text>
      </g>

      {rows.map((y, i) => (
        <g
          key={FANOUT[i]}
          opacity={inView ? 1 : 0}
          style={{ transition: `opacity 520ms ${260 + i * 90}ms linear` }}
        >
          <rect
            x="438"
            y={y}
            width="364"
            height="36"
            rx="9"
            fill="rgb(var(--am-blue) / 0.08)"
            stroke="rgb(var(--am-blue-lit) / 0.45)"
            strokeWidth="1"
          />
          <text x="458" y={y + 23} fill="rgb(var(--am-title))" fontSize="14">
            {FANOUT[i]}
          </text>
        </g>
      ))}
    </svg>
    </div>
  );
}

/** The two lists that follow the fan-out diagram: what to do with it and
 *  what it is not permission to do. */
export function FanOutRules() {
  const cols: { title: string; tone: "blue" | "rose"; items: string[] }[] = [
    {
      title: "Write for fan-out",
      tone: "blue",
      items: [
        "One strong page per topic, not per keyword",
        "Answer the next 3–5 questions on the same page",
        "Lead each section with the answer, then the proof",
      ],
    },
    {
      title: "Don't",
      tone: "rose",
      items: [
        "Spin up 50 near-copies for each variation",
        "Rewrite in “AI-friendly” keyword soup",
        "Publish facts any model already knows",
      ],
    },
  ];

  return (
    <div className="grid gap-5 sm:grid-cols-2">
      {cols.map((col) => (
        <div key={col.title} className="am-panel px-5 py-6 sm:px-6">
          <h3 className="text-[15px] font-semibold tracking-[-0.01em] text-[rgb(var(--am-title))]">
            {col.title}
          </h3>
          <ul className="mt-5 space-y-3">
            {col.items.map((item) => (
              <li
                key={item}
                className="relative pl-6 text-[15px] leading-[1.5] text-[rgb(var(--am-body))]"
              >
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-[0.58em] h-[5px] w-[5px] rounded-full"
                  style={{
                    background:
                      col.tone === "blue"
                        ? "rgb(var(--am-blue-lit))"
                        : "rgb(var(--am-rose) / 0.8)",
                  }}
                />
                {item}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

/* ── 03 · what correlates with visibility ───────────────────────────── */

export function BrandCorrelation() {
  return (
    <HBars
      max={0.7}
      labelWidth={190}
      data={[
        { label: "Brand web mentions", value: 0.664, display: "0.664", tone: "blue" },
        { label: "Branded anchor text", value: 0.527, display: "0.527", tone: "pale" },
        { label: "Branded search volume", value: 0.392, display: "0.392", tone: "pale" },
        { label: "Domain Rating", value: 0.326, display: "0.326", tone: "grey" },
        { label: "Referring domains", value: 0.295, display: "0.295", tone: "grey" },
        { label: "Backlinks", value: 0.218, display: "0.218", tone: "grey" },
      ]}
    />
  );
}

/* ── 04 · Google citing Google ──────────────────────────────────────── */

export function GoogleShare() {
  return (
    <div className="relative">
      <VBars
        height={190}
        max={21}
        barWidth={170}
        data={[
          { label: "June 2025", value: 5.7, display: "5.7%", tone: "grey" },
          { label: "February 2026", value: 17.42, display: "17.42%", tone: "blue" },
        ]}
      />
      <span className="pointer-events-none absolute left-1/2 top-[38%] -translate-x-1/2 text-center text-[13px] font-semibold leading-tight text-[rgb(var(--am-amber))]">
        3x in
        <br />
        ~8 months
      </span>
    </div>
  );
}

export function MostCited() {
  return (
    <HBars
      labelWidth={120}
      max={1200}
      data={[
        { label: "wikipedia.org", value: 1135, display: "1,135", tone: "pale" },
        { label: "youtube.com", value: 962, display: "962", tone: "pale" },
        { label: "blog.google", value: 602, display: "602", tone: "blue" },
        { label: "reddit.com", value: 589, display: "589", tone: "pale" },
        { label: "google.com", value: 569, display: "569", tone: "blue" },
        { label: "amazon.com", value: 431, display: "431", tone: "pale" },
      ]}
    />
  );
}

/* ── 05 · clicks and what they are worth ────────────────────────────── */

export function VisitsPer100() {
  return (
    <HBars
      labelWidth={140}
      barHeight={34}
      max={70}
      data={[
        { label: "No AI Overview", value: 66, display: "~66", tone: "pale" },
        { label: "With AI Overview", value: 57, display: "~57", tone: "blue" },
        { label: "AI Mode", value: 7, display: "~7", tone: "navy" },
      ]}
    />
  );
}

export function OrganicCtr() {
  return (
    <VBars
      height={190}
      max={4}
      data={[
        { label: "No AI Overview", value: 3.3, display: "3.3%", tone: "pale" },
        { label: "AIO, you're cited", value: 2.1, display: "2.1%", tone: "blue" },
        { label: "AIO, not cited", value: 0.9, display: "0.9%", tone: "grey" },
      ]}
    />
  );
}

/* ── 06 · seven companies with receipts ─────────────────────────────── */

type Case = {
  key: string;
  name: string;
  meta: string;
  headline: string;
  headlineSub: string;
  did: string;
  beforeLabel: string;
  afterLabel: string;
  before: number;
  after: number;
  beforeText: string;
  afterText: string;
  note: string;
  tint: string;
};

const CASES: Case[] = [
  {
    key: "A",
    name: "Ahrefs",
    meta: "SaaS · 30 days, Jun 2025",
    headline: "23x",
    headlineSub: "conversion vs organic",
    did: "Tracked AI search as its own channel instead of lumping it into “organic”.",
    beforeLabel: "Traffic",
    afterLabel: "Signups",
    before: 0.5,
    after: 12.1,
    beforeText: "0.5%",
    afterText: "12.1%",
    note: "First-party. Mostly ChatGPT.",
    tint: "245 158 11",
  },
  {
    key: "W",
    name: "Webflow",
    meta: "SaaS · Oct 2024 → Jun 2025",
    headline: "4x",
    headlineSub: "share of signups from AI",
    did: "Rewrote ~1,500 template pages to answer questions directly. Earned Reddit and YouTube mentions.",
    beforeLabel: "Before",
    afterLabel: "After",
    before: 2,
    after: 8,
    beforeText: "2%",
    afterText: "8%",
    note: "First-party (Webflow blog). All AI search.",
    tint: "99 102 241",
  },
  {
    key: "S",
    name: "SmartRent",
    meta: "B2B proptech · ~1 month",
    headline: "+50%",
    headlineSub: "AI Overview citations",
    did: "Fixed indexing and redirects, added FAQs to existing pages, got listed in “top 10” roundups.",
    beforeLabel: "Before",
    afterLabel: "After",
    before: 64,
    after: 96,
    beforeText: "64",
    afterText: "96",
    note: "Also ~10 SQLs/month from LLMs (~$126K pipeline). Agency: Single Grain.",
    tint: "16 185 129",
  },
  {
    key: "P",
    name: "PlushBeds",
    meta: "Ecommerce · Feb → Jun 2025",
    headline: "10.5x",
    headlineSub: "AI Overview answers",
    did: "Built pages around entities, added FAQ and Product schema, TL;DR summaries and Q&A blocks.",
    beforeLabel: "Before",
    afterLabel: "After",
    before: 14,
    after: 147,
    beforeText: "14",
    afterText: "147",
    note: "Google organic sessions +40%. Agency: ResultFirst.",
    tint: "168 85 247",
  },
  {
    key: "L",
    name: "LS Building Products",
    meta: "Manufacturing · 6 months",
    headline: "+540%",
    headlineSub: "AI Overview mentions",
    did: "Built content pillars for siding, windows and roofing, plus interactive calculators.",
    beforeLabel: "Before",
    afterLabel: "After",
    before: 100,
    after: 640,
    beforeText: "100",
    afterText: "640",
    note: "Indexed to 100. Organic traffic +67%. Agency: Single Grain.",
    tint: "202 138 4",
  },
  {
    key: "D",
    name: "Decentriq",
    meta: "B2B data · Apr → Oct 2025",
    headline: "3.2x",
    headlineSub: "AI citations",
    did: "Mostly technical SEO: redirect chains, Core Web Vitals, structured data, orphan pages.",
    beforeLabel: "Before",
    afterLabel: "After",
    before: 14,
    after: 45,
    beforeText: "14",
    afterText: "45",
    note: "Organic traffic +61%. Agency: Position Digital.",
    tint: "30 58 138",
  },
  {
    key: "S",
    name: "53 brands (Seer study)",
    meta: "Mixed · 2026",
    headline: "~2.3x",
    headlineSub: "organic CTR when cited",
    did: "Compared queries where they were cited in an AI Overview vs not cited.",
    beforeLabel: "Not cited",
    afterLabel: "Cited",
    before: 0.9,
    after: 2.1,
    beforeText: "0.9%",
    afterText: "2.1%",
    note: "5.47M queries. Correlation, not proof of cause.",
    tint: "100 116 139",
  },
];

function CaseCard({ c, delay }: { c: Case; delay: number }) {
  const [ref, inView] = useInView<HTMLDivElement>();
  const ceiling = Math.max(c.before, c.after);

  return (
    <div
      ref={ref}
      className={`reveal ${inView ? "is-in" : ""} am-panel am-lift flex flex-col px-5 py-5 sm:px-6`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      <div className="flex items-start gap-3.5">
        <span
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] text-[15px] font-bold text-white"
          style={{ background: `rgb(${c.tint})` }}
          aria-hidden="true"
        >
          {c.key}
        </span>

        <div className="min-w-0 flex-1">
          <h3 className="text-[16.5px] font-semibold leading-tight tracking-[-0.015em] text-[rgb(var(--am-title))]">
            {c.name}
          </h3>
          <p className="mt-0.5 text-[12.5px] text-[rgb(var(--am-dim))]">{c.meta}</p>
        </div>

        <div className="shrink-0 text-right">
          <span className="block text-[23px] font-bold leading-none tracking-[-0.025em] text-[rgb(var(--am-blue-lit))]">
            {c.headline}
          </span>
          <span className="mt-1 block text-[11.5px] leading-tight text-[rgb(var(--am-dim))]">
            {c.headlineSub}
          </span>
        </div>
      </div>

      <p className="mt-4 text-[14.5px] leading-[1.5] text-[rgb(var(--am-body))]">
        <span className="font-semibold text-[rgb(var(--am-title))]">Did:</span> {c.did}
      </p>

      <div className="mt-5 space-y-2">
        {(
          [
            [c.beforeLabel, c.before, c.beforeText, "grey"],
            [c.afterLabel, c.after, c.afterText, "blue"],
          ] as const
        ).map(([label, value, text, tone]) => (
          <div key={label} className="flex items-center gap-3">
            <span className="w-16 shrink-0 text-[12px] text-[rgb(var(--am-dim))]">{label}</span>
            <div className="h-[11px] min-w-0 flex-1 overflow-hidden rounded-full bg-[rgb(var(--am-hair)_/_0.08)]">
              <div
                className="am-run h-full rounded-full"
                style={{
                  background: FILL[tone as Tone],
                  width: inView ? `${Math.max((value / ceiling) * 100, 3)}%` : 0,
                  transitionDelay: `${delay + (tone === "blue" ? 120 : 0)}ms`,
                }}
              />
            </div>
            <span
              className="w-14 shrink-0 text-right text-[13px] font-semibold tabular-nums"
              style={{ color: tone === "blue" ? INK.blue : "rgb(var(--am-body))" }}
            >
              {text}
            </span>
          </div>
        ))}
      </div>

      <p className="mt-4 text-[12px] leading-[1.45] text-[rgb(var(--am-dim))]">{c.note}</p>
    </div>
  );
}

export function CaseGrid({ children }: { children?: React.ReactNode }) {
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {CASES.map((c, i) => (
        <CaseCard key={c.name} c={c} delay={i * 60} />
      ))}
      {children}
    </div>
  );
}

/* ── the pattern behind the seven ───────────────────────────────────── */

const MATRIX_COLS = ["Ahrefs", "Webflow", "SmartRent", "PlushBeds", "LS Building", "Decentriq"];

const MATRIX_ROWS: [string, number[]][] = [
  ["Answered real buyer questions", [1, 3]],
  ["Fixed technical SEO first", [2, 5]],
  ["Added FAQs or schema", [2, 3, 5]],
  ["Earned mentions on other sites", [1, 2]],
  ["Built topic pillars or tools", [4]],
  ["Tracked AI as its own channel", [0, 1]],
];

/** Six moves against six companies. A dot where a case study says they
 *  did it; a hairline dash where it does not say, which is not the same
 *  as a no. */
export function PatternMatrix() {
  return (
    <div className="-mx-5 overflow-x-auto px-5 sm:-mx-7 sm:px-7">
      <table className="w-full border-collapse text-left" style={{ minWidth: 760 }}>
        <thead>
          <tr>
            <th className="w-[230px] bg-[rgb(var(--am-blue)_/_0.08)] px-4 py-3" />
            {MATRIX_COLS.map((col) => (
              <th
                key={col}
                scope="col"
                className="bg-[rgb(var(--am-blue)_/_0.08)] px-3 py-3 text-center text-[12px] font-semibold uppercase tracking-[0.06em] text-[rgb(var(--am-blue-lit))]"
              >
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {MATRIX_ROWS.map(([row, hits]) => (
            <tr key={row} className="border-t border-[rgb(var(--am-hair)_/_0.09)]">
              <th
                scope="row"
                className="px-4 py-4 text-left text-[14.5px] font-semibold text-[rgb(var(--am-title))]"
              >
                {row}
              </th>
              {MATRIX_COLS.map((col, i) => (
                <td key={col} className="px-3 py-4 text-center">
                  {hits.includes(i) ? (
                    <>
                      <span
                        aria-hidden="true"
                        className="inline-block h-[9px] w-[9px] rounded-full bg-[rgb(var(--am-blue))]"
                      />
                      <span className="sr-only">yes</span>
                    </>
                  ) : (
                    <>
                      <span aria-hidden="true" className="text-[rgb(var(--am-dim)_/_0.5)]">
                        ·
                      </span>
                      <span className="sr-only">not reported</span>
                    </>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ── 08 · churn, myths and the plan ─────────────────────────────────── */

export function CitationChurn() {
  return (
    <HBars
      labelWidth={150}
      barHeight={26}
      max={80}
      data={[
        { label: "AI Overviews", value: 5, display: "5%", tone: "pale" },
        { label: "Google AI Mode", value: 56, display: "56%", tone: "blue" },
        { label: "ChatGPT Search", value: 74, display: "74%", tone: "grey" },
      ]}
    />
  );
}

const MYTHS: [string, string][] = [
  ["“You need llms.txt.”", "Search ignores it. Your devs can stop arguing."],
  ["“Chop pages into tiny chunks.”", "No ideal length. One page can cover several topics."],
  ["“There's secret AI schema.”", "None needed. Just match structured data to the page."],
  ["“This tool sees Google's AI data.”", "Google says no third-party tool has that access."],
];

export function Myths() {
  return (
    <div className="am-panel h-full px-5 py-6 sm:px-6">
      <h3 className="text-[15px] font-semibold tracking-[-0.01em] text-[rgb(var(--am-title))]">
        Myths Google itself has killed
      </h3>
      <ul className="mt-5 divide-y divide-[rgb(var(--am-hair)_/_0.08)]">
        {MYTHS.map(([claim, rebuttal]) => (
          <li key={claim} className="flex gap-3 py-3.5 first:pt-0 last:pb-0">
            <span className="mt-[3px] shrink-0 rounded-[6px] bg-[rgb(var(--am-rose)_/_0.14)] px-2 py-[3px] text-[10px] font-semibold uppercase tracking-[0.1em] text-[rgb(var(--am-rose))]">
              Myth
            </span>
            <p className="text-[14.5px] leading-[1.5] text-[rgb(var(--am-body))]">
              <span className="font-semibold text-[rgb(var(--am-title))]">{claim}</span> {rebuttal}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

const PLAN: [string, string][] = [
  [
    "Week 1",
    "Turn on Search Console's Generative AI report. Track AI referrals as their own channel.",
  ],
  ["Week 2", "Answer the 20 questions sales and support hear most, with your own data."],
  ["Week 3", "Complete Google Business Profile and Merchant Center. Post one useful YouTube video."],
  ["Week 4", "Earn real mentions on Reddit, newsletters and podcasts. Report signups, not sessions."],
];

export function ThirtyDayPlan() {
  return (
    <div className="am-panel h-full px-5 py-6 sm:px-6">
      <h3 className="text-[15px] font-semibold tracking-[-0.01em] text-[rgb(var(--am-title))]">
        The 30-day plan
      </h3>
      <ol className="mt-5 divide-y divide-[rgb(var(--am-hair)_/_0.08)]">
        {PLAN.map(([week, task]) => (
          <li key={week} className="flex gap-4 py-3.5 first:pt-0 last:pb-0">
            <span className="w-[56px] shrink-0 text-[14px] font-semibold text-[rgb(var(--am-blue-lit))]">
              {week}
            </span>
            <p className="text-[14.5px] leading-[1.5] text-[rgb(var(--am-body))]">{task}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ── masthead ───────────────────────────────────────────────────────── */

const STATS: [string, string, string][] = [
  ["1B+", "monthly AI Mode users, one year after launch", "Google, May 2026"],
  ["3x", "longer queries than classic Google search", "Google, May 2026"],
  ["~93%", "of AI Mode sessions end with no click out", "Semrush, 69M sessions, 2025"],
  ["56%", "of cited domains change every week", "SISTRIX, 82K prompts, 2026"],
];

/** The four numbers the report opens on, in its own order. */
export function StatRow() {
  const [ref, inView] = useInView<HTMLDivElement>();

  return (
    <div ref={ref} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {STATS.map(([value, what, source], i) => (
        <div
          key={value}
          className={`reveal ${inView ? "is-in" : ""} am-panel px-5 py-5`}
          style={{ transitionDelay: `${i * 70}ms` }}
        >
          <span className="block text-[30px] font-bold leading-none tracking-[-0.03em] text-[rgb(var(--am-blue-lit))]">
            {value}
          </span>
          <p className="mt-3 text-[14px] leading-[1.45] text-[rgb(var(--am-body))]">{what}</p>
          <p className="mt-2.5 text-[11.5px] text-[rgb(var(--am-dim))]">{source}</p>
        </div>
      ))}
    </div>
  );
}

/**
 * The hero plate. The reference runs a full-width illustration on
 * saturated blue here, so this is the report's own argument drawn the
 * same way: a question entering on the left, Google's fan-out splitting
 * it, and one answer coming out citing fourteen to sixteen domains —
 * only a couple of which are yours.
 */
export function HeroPlate() {
  const chips = [0, 1, 2, 3, 4];

  return (
    <div className="relative overflow-hidden rounded-[26px] bg-[rgb(var(--am-blue))]">
      <svg
        viewBox="0 0 1200 560"
        className="w-full"
        role="img"
        aria-label="A question fans out into several searches and returns as one answer citing many domains"
      >
        <title>How an AI Mode answer gets built</title>

        <defs>
          <pattern id="am-hero-grid" width="48" height="48" patternUnits="userSpaceOnUse">
            <path d="M 48 0 L 0 0 0 48" fill="none" stroke="#fff" strokeWidth="1" opacity="0.07" />
          </pattern>
          <linearGradient id="am-hero-wash" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fff" stopOpacity="0.1" />
            <stop offset="60%" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
        </defs>

        <rect width="1200" height="560" fill="url(#am-hero-grid)" />
        <rect width="1200" height="560" fill="url(#am-hero-wash)" />

        {/* the question */}
        <g>
          <rect
            x="56"
            y="232"
            width="236"
            height="96"
            rx="18"
            fill="#fff"
            fillOpacity="0.14"
            stroke="#fff"
            strokeOpacity="0.5"
          />
          <text x="82" y="262" fill="#fff" fillOpacity="0.72" fontSize="12" letterSpacing="1.6">
            ONE QUESTION
          </text>
          <text x="82" y="292" fill="#fff" fontSize="19" fontWeight="600">
            3x longer than a
          </text>
          <text x="82" y="316" fill="#fff" fontSize="19" fontWeight="600">
            classic search
          </text>
        </g>

        {/* fan-out */}
        {chips.map((i) => {
          const y = 112 + i * 84;
          return (
            <g key={i}>
              <path
                d={`M 292 280 C 350 280, 352 ${y + 24}, 408 ${y + 24}`}
                fill="none"
                stroke="#fff"
                strokeOpacity="0.45"
                strokeWidth="1.6"
                strokeDasharray="5 6"
              />
              <rect
                x="408"
                y={y}
                width="214"
                height="48"
                rx="12"
                fill="#fff"
                fillOpacity="0.12"
                stroke="#fff"
                strokeOpacity="0.34"
              />
              <rect x="428" y={y + 20} width={128 - i * 14} height="8" rx="4" fill="#fff" fillOpacity="0.55" />
            </g>
          );
        })}

        <text
          x="515"
          y="92"
          fill="#fff"
          fillOpacity="0.72"
          fontSize="12"
          letterSpacing="1.6"
          textAnchor="middle"
        >
          QUERY FAN-OUT
        </text>

        {/* converge */}
        {chips.map((i) => {
          const y = 112 + i * 84;
          return (
            <path
              key={`c-${i}`}
              d={`M 622 ${y + 24} C 686 ${y + 24}, 688 280, 752 280`}
              fill="none"
              stroke="#fff"
              strokeOpacity="0.45"
              strokeWidth="1.6"
              strokeDasharray="5 6"
            />
          );
        })}

        {/* the answer */}
        <g>
          <rect x="752" y="150" width="392" height="260" rx="20" fill="#fff" fillOpacity="0.16" stroke="#fff" strokeOpacity="0.5" />
          <text x="784" y="192" fill="#fff" fillOpacity="0.72" fontSize="12" letterSpacing="1.6">
            ONE ANSWER
          </text>

          {[0, 1, 2].map((r) => (
            <rect
              key={r}
              x="784"
              y={214 + r * 22}
              width={328 - r * 56}
              height="9"
              rx="4.5"
              fill="#fff"
              fillOpacity="0.5"
            />
          ))}

          <text x="784" y="312" fill="#fff" fillOpacity="0.72" fontSize="12" letterSpacing="1.6">
            CITES 14–16 DOMAINS
          </text>

          {/* Two of the sixteen are solid: the share of an answer any one
              site realistically owns. */}
          {Array.from({ length: 16 }).map((_, i) => (
            <circle
              key={i}
              cx={790 + (i % 8) * 42}
              cy={340 + Math.floor(i / 8) * 34}
              r="11"
              fill="#fff"
              fillOpacity={i === 2 || i === 11 ? 0.95 : 0.26}
            />
          ))}

          <text x="784" y="398" fill="#fff" fillOpacity="0.8" fontSize="13">
            56% of them change next week
          </text>
        </g>
      </svg>
    </div>
  );
}
