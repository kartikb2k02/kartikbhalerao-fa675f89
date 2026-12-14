"use client";

import React from "react";

import { useInView } from "@/components/monetization/motion";
import { NumberRow } from "@/components/postquantum/Chrome";

/**
 * The drawings in "Post-quantum is now post-AI".
 *
 * Same job as the AI Mode report's figures, and the same reason for
 * existing: they arrived as flat pictures in a five-page PDF, and they
 * are rebuilt as markup so the labels are the page's own type, so the
 * numbers can be selected and read aloud, and so the whole thing
 * follows the reader's theme instead of punching a white plate through
 * a dark page.
 *
 * Every number, quote, date and caveat is the report's, unchanged.
 *
 * The palette is three terms and they mean things, which is what keeps
 * a page of deadline charts legible:
 *
 *   coral  the deadline, the gap, the thing still to do
 *   teal   the part that is already done or already safe
 *   navy   a third term in a sequence, or a neutral quantity
 *   grey   context that is not part of the argument
 */

type Tone = "coral" | "teal" | "navy" | "pale" | "grey";

const FILL: Record<Tone, string> = {
  coral: "rgb(var(--am-blue))",
  teal: "rgb(var(--am-teal))",
  navy: "rgb(var(--am-navy))",
  pale: "rgb(var(--am-blue-pale))",
  grey: "rgb(var(--am-grey))",
};

const INK: Record<Tone, string> = {
  coral: "rgb(var(--am-blue-lit))",
  teal: "rgb(var(--am-teal))",
  navy: "rgb(var(--am-navy))",
  pale: "rgb(var(--am-title))",
  grey: "rgb(var(--am-dim))",
};

/** The bare channel, for a card that wants the colour as a wash rather
 *  than as ink. Written without `rgb(...)` so an alpha can be appended. */
const TINT: Record<Tone, string> = {
  coral: "var(--am-blue)",
  teal: "var(--am-teal)",
  navy: "var(--am-navy)",
  pale: "var(--am-blue-pale)",
  grey: "var(--am-grey)",
};

/* ── 01 · the timeline ──────────────────────────────────────────────── */

type Event = {
  n: number;
  date: string;
  /** Where the dot sits on the Nov 14 – Dec 6 axis, 0–1. */
  at: number;
  tone: Tone;
  body: React.ReactNode;
};

const EVENTS: Event[] = [
  {
    n: 1,
    date: "Nov 16",
    at: 0.09,
    tone: "navy",
    body: (
      <>
        A new panel of independent cryptographers (CIRG) receives the AI findings for review.
      </>
    ),
  },
  {
    n: 2,
    date: "Nov 30",
    at: 0.71,
    tone: "teal",
    body: (
      <>
        Anthropic posts 4 lattice papers, found by an unreleased Claude model, with
        machine-checked proofs.
      </>
    ),
  },
  {
    n: 3,
    date: "Dec 1",
    at: 0.775,
    tone: "navy",
    body: <>NSA advisory &ldquo;Immediate Actions to Push Toward Post-Quantum&rdquo; is dated.</>,
  },
  {
    n: 4,
    date: "Dec 2",
    at: 0.84,
    tone: "coral",
    body: <>NSA press release, plus a joint NSA, ONCD and CISA statement.</>,
  },
  {
    n: 5,
    date: "Dec 2, late",
    at: 0.84,
    tone: "coral",
    body: (
      <>
        Amazon, Anthropic, Apple, Cloudflare, Google, Microsoft, OpenAI and Oracle back the
        guidance.
      </>
    ),
  },
];

/**
 * Sixteen days, drawn as sixteen days.
 *
 * The axis is to scale rather than evenly spaced, because the shape of
 * the story is that nothing happened for a fortnight and then four
 * things happened in three days. Evenly spaced cards would throw that
 * away. Events 4 and 5 fall on the same date, so the fifth is lifted
 * off the line rather than hidden behind the fourth.
 */
export function Timeline() {
  const [ref, inView] = useInView<HTMLDivElement>();

  const dot = (tone: Tone, filled: boolean, n: number) => (
    <span
      className="flex h-[26px] w-[26px] items-center justify-center rounded-full text-[12px] font-semibold tabular-nums"
      style={{
        background: filled ? FILL[tone] : "rgb(var(--am-panel))",
        border: filled ? "none" : `1.5px solid ${FILL[tone]}`,
        color: filled ? "#fff" : INK[tone],
      }}
    >
      {n}
    </span>
  );

  return (
    <div ref={ref}>
      {/* The axis is the part that cannot shrink: twenty-three day ticks
          and four date labels need room, so on a narrow screen this
          block alone scrolls sideways. The cards under it reflow
          normally. */}
      <div className="-mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0">
        <div style={{ minWidth: 540 }}>
      {/* the axis */}
      <div className="relative h-[108px]">
        <div className="absolute inset-x-0 top-[72px] h-px bg-[rgb(var(--am-hair)_/_0.5)]" />

        {/* Day ticks, so "16 days" is a measured distance and not a
            claim. The last one is pinned to the right edge rather than
            left:100%, which would hang a pixel outside the box and give
            the figure a scrollbar it does not need. */}
        {Array.from({ length: 23 }).map((_, i) => (
          <span
            key={i}
            aria-hidden="true"
            className="absolute top-[68px] h-[7px] w-px bg-[rgb(var(--am-hair)_/_0.16)]"
            style={
              i === 22 ? { right: 0 } : { left: `${(i / 22) * 100}%` }
            }
          />
        ))}

        {EVENTS.map((e) => (
          <span
            key={e.n}
            className="absolute -translate-x-1/2"
            style={{ left: `${e.at * 100}%`, top: e.n === 5 ? 20 : 59 }}
          >
            {dot(e.tone, e.n !== 5, e.n)}
          </span>
        ))}

        {/* The fifth event's riser, so its dot still reads as attached. */}
        <span
          aria-hidden="true"
          className="absolute w-px bg-[rgb(var(--am-blue)_/_0.4)]"
          style={{ left: "84%", top: 46, height: 26 }}
        />

        {[
          ["Nov 16", 0.09],
          ["Nov 23", 0.39],
          ["Nov 30", 0.71],
          ["Dec 2", 0.84],
        ].map(([label, at]) => (
          <span
            key={label as string}
            className="absolute top-[86px] -translate-x-1/2 text-[12px] text-[rgb(var(--am-dim))]"
            style={{ left: `${(at as number) * 100}%` }}
          >
            {label}
          </span>
        ))}
      </div>

      {/* The span the story is about. The row is given real height
          rather than the 18px the rule needs, because the "16 days"
          label's line box is taller than that and a one-pixel overflow
          is enough to hang a scrollbar off the figure. */}
      <div className="relative mt-5 h-6">
        <div
          className="am-run absolute top-[8px] h-px bg-[rgb(var(--am-blue)_/_0.55)]"
          style={{ left: "9%", width: inView ? "75%" : 0 }}
        />
        <span className="absolute left-1/2 top-0 -translate-x-1/2 bg-[rgb(var(--am-panel))] px-3 text-[12.5px] font-semibold text-[rgb(var(--am-blue-lit))]">
          16 days
        </span>
      </div>
        </div>
      </div>

      {/* the cards */}
      <div className="mt-6 grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {EVENTS.map((e) => (
          <div key={e.n} className="am-panel px-4 py-4">
            <div className="flex items-center gap-2.5">
              {dot(e.tone, e.n !== 5, e.n)}
              <span className="font-mono text-[11.5px] font-semibold uppercase tracking-[0.1em] text-[rgb(var(--am-title))]">
                {e.date}
              </span>
            </div>
            <p className="mt-3 text-[13.5px] leading-[1.5] text-[rgb(var(--am-body))]">{e.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── 02 · the short version ─────────────────────────────────────────── */

const TLDR: [string, Tone, React.ReactNode][] = [
  [
    "What happened",
    "navy",
    <>
      Frontier AI companies privately told the US government about discoveries that affect some
      cryptography in use today. The NSA&rsquo;s answer: move to post-quantum crypto{" "}
      <strong className="font-semibold text-[rgb(var(--am-title))]">immediately</strong>.
    </>,
  ],
  [
    "What it isn't",
    "teal",
    <>
      Not a broken internet. The one published result is a quantum attack so expensive the authors
      call it &ldquo;galactic&rdquo;. Nothing deployed is at risk today.
    </>,
  ],
  [
    "Why it matters",
    "coral",
    <>
      AI is now finding new math faster than standards can adapt. The only real defense is being
      able to swap algorithms fast. That&rsquo;s a product decision, not just a security one.
    </>,
  ],
];

/**
 * The short version: three ruled columns, not three tinted cards.
 *
 * The colour stays, because the report asks you to hold three
 * incompatible things at once — it happened, it is not a disaster, it
 * still changes your roadmap — and without it they merge into one grey
 * paragraph. But the colour now sits in the kicker and in a 3px rule
 * over each column, which says the same thing without three pastel
 * rectangles saying "card, card, card" first.
 */
export function Tldr() {
  const [ref, inView] = useInView<HTMLDivElement>();

  return (
    <div ref={ref} className="grid gap-x-10 gap-y-9 lg:grid-cols-3">
      {TLDR.map(([title, tone, body], i) => (
        <div
          key={title}
          className={`reveal ${inView ? "is-in" : ""}`}
          style={{ transitionDelay: `${i * 80}ms` }}
        >
          <span
            aria-hidden="true"
            className="block h-[3px] w-12"
            style={{ background: FILL[tone] }}
          />
          <span
            className="mt-5 block font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em]"
            style={{ color: INK[tone] }}
          >
            {title}
          </span>
          <p className="mt-4 text-[16px] leading-[1.55] text-[rgb(var(--am-body))]">{body}</p>
        </div>
      ))}
    </div>
  );
}

/* ── 03 · the paper, by the numbers ─────────────────────────────────── */

const PAPER: [string, string][] = [
  ["4", "research papers on lattice cryptography"],
  ["541", "pages of results found by the model"],
  ["132", "main statements machine-checked in Lean 4"],
  ["190", "supporting statements, also machine-checked"],
];

export function PaperStats() {
  const [ref, inView] = useInView<HTMLDivElement>();

  return (
    <div ref={ref} className="grid gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
      {PAPER.map(([value, what], i) => (
        <div
          key={value}
          className={`reveal ${inView ? "is-in" : ""} border-[rgb(var(--am-hair)_/_0.12)] lg:border-l lg:first:border-l-0 lg:pl-7 lg:first:pl-0`}
          style={{ transitionDelay: `${i * 70}ms` }}
        >
          <span
            className="block text-[46px] font-semibold leading-[0.9] tracking-[-0.04em]"
            style={{ color: INK.navy }}
          >
            {value}
          </span>
          <p className="mt-4 max-w-[24ch] text-[14.5px] leading-[1.45] text-[rgb(var(--am-body))]">
            {what}
          </p>
        </div>
      ))}
    </div>
  );
}

/**
 * How big "galactic" is.
 *
 * The bars are drawn to the EXPONENT, not the value — the report's own
 * choice, and the only one that fits on a page: at true scale the first
 * two bars are not merely short, they are narrower than an atom. The
 * header says so, in the report's words, because a reader who misses
 * that reads the chart as "eight times harder".
 */
const WORK: { label: string; sub: string; exp: number; display: React.ReactNode; tone: Tone; note?: string }[] = [
  {
    label: "AES-128",
    sub: "Security level already treated as unbreakable",
    exp: 128,
    display: (
      <>
        2<sup>128</sup>
      </>
    ),
    tone: "teal",
  },
  {
    label: "Atoms in the observable universe",
    sub: "Common estimate of about 10^80",
    exp: 266,
    display: (
      <>
        2<sup>266</sup>
      </>
    ),
    tone: "navy",
  },
  {
    label: "The AI-found attack",
    sub: "At standard ML-KEM / ML-DSA sizes",
    exp: 1000,
    display: (
      <>
        2<sup>1000+</sup>
      </>
    ),
    tone: "coral",
    note: "2^734 times more work than counting every atom",
  },
];

export function GalacticScale() {
  const [ref, inView] = useInView<HTMLDivElement>();

  return (
    <div ref={ref}>
      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-[rgb(var(--am-hair)_/_0.1)] pb-3">
        <h3 className="text-[15px] font-semibold tracking-[-0.01em] text-[rgb(var(--am-title))]">
          How big is &ldquo;galactic&rdquo;?
        </h3>
        <span className="text-[12.5px] text-[rgb(var(--am-dim))]">
          Work needed, in powers of 2. Each +1 doubles it.
        </span>
      </div>

      <div className="space-y-5">
        {WORK.map((w) => (
          <div key={w.label} className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-5">
            <span className="shrink-0 sm:w-[260px]">
              <span className="block text-[14px] font-semibold leading-tight text-[rgb(var(--am-title))]">
                {w.label}
              </span>
              <span className="block text-[12.5px] text-[rgb(var(--am-dim))]">{w.sub}</span>
            </span>

            <span className="flex min-w-0 flex-1 items-center gap-3 border-l border-[rgb(var(--am-hair)_/_0.2)] pl-0">
              <span
                className="am-run flex h-[34px] items-center justify-center rounded-[6px] px-3"
                style={{
                  background: FILL[w.tone],
                  width: inView ? `${(w.exp / 1000) * 100}%` : 0,
                }}
              >
                {w.note && (
                  <span className="truncate text-[12.5px] font-medium text-white">{w.note}</span>
                )}
              </span>
              <span
                className="shrink-0 text-[17px] font-bold tabular-nums"
                style={{ color: INK[w.tone] }}
              >
                {w.display}
              </span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── 04 · what it is, what it isn't ─────────────────────────────────── */

const IS: React.ReactNode[] = [
  <>
    A <strong className="font-semibold text-[rgb(var(--am-title))]">quantum</strong> algorithm. It
    needs a large quantum computer.
  </>,
  <>
    Faster than before{" "}
    <strong className="font-semibold text-[rgb(var(--am-title))]">as key sizes grow</strong>{" "}
    (quasi-polynomial time).
  </>,
  <>Aimed at module-lattice math under ML-KEM and ML-DSA.</>,
  <>Formally verified, not just claimed.</>,
];

const ISNT: React.ReactNode[] = [
  <>A practical attack on any system deployed today.</>,
  <>
    A classical speed-up. The search found{" "}
    <strong className="font-semibold text-[rgb(var(--am-title))]">none</strong>.
  </>,
  <>A reason to drop ML-KEM or ML-DSA.</>,
  <>Confirmed as the only finding behind the NSA warning.</>,
];

/**
 * Two columns under two rules, rather than two tinted blocks.
 *
 * The tick and the cross already carry the polarity; a coloured ground
 * behind each list was saying the same thing a third time, and on a
 * cream page two large pastel rectangles side by side are the single
 * most generated-looking thing a layout can do.
 */
export function IsIsnt() {
  const column = (
    title: string,
    items: React.ReactNode[],
    tone: Tone,
    mark: "check" | "cross"
  ) => (
    <div>
      <span aria-hidden="true" className="block h-[3px] w-12" style={{ background: FILL[tone] }} />
      <span
        className="mt-5 block font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em]"
        style={{ color: INK[tone] }}
      >
        {title}
      </span>
      <ul className="mt-5 divide-y divide-[rgb(var(--am-hair)_/_0.1)]">
        {items.map((item, i) => (
          <li key={i} className="flex gap-3.5 py-3.5 first:pt-0 last:pb-0">
            <span
              aria-hidden="true"
              className="mt-[3px] shrink-0 text-[14px] font-bold leading-[1.5]"
              style={{ color: INK[tone] }}
            >
              {mark === "check" ? "\u2713" : "\u2715"}
            </span>
            <p className="text-[15.5px] leading-[1.5] text-[rgb(var(--am-body))]">{item}</p>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <div className="grid gap-x-12 gap-y-10 lg:grid-cols-2">
      {column("What it is", IS, "teal", "check")}
      {column("What it isn't", ISNT, "coral", "cross")}
    </div>
  );
}

/* ── 05 · prior art, and the part nobody has explained ──────────────── */

const PRIOR: [string, React.ReactNode][] = [
  [
    "Jul 2026",
    <>
      An earlier Claude model found an attack on HAWK, a candidate post-quantum signature, and a
      faster attack on reduced-round AES.
    </>,
  ],
  [
    "Nov 30",
    <>The lattice papers: a new quantum algorithm against the math of the two main US standards.</>,
  ],
  [
    "Dec 2",
    <>
      The NSA cites &ldquo;recent discoveries&rdquo; from frontier AI companies. Plural. Nobody has
      named them all.
    </>,
  ],
];

/**
 * The prior art, as a ruled list.
 *
 * The Prince quote used to live beside this in a second column; it has
 * moved out to the page as a full-width pull quote, because it is the
 * one unexplained line in the story and a 21px italic in a side column
 * was burying it.
 */
export function PriorArt() {
  return (
    <ol className="divide-y divide-[rgb(var(--am-hair)_/_0.1)]">
      {PRIOR.map(([when, what]) => (
        <li key={when} className="flex flex-col gap-2 py-5 first:pt-0 last:pb-0 sm:flex-row sm:gap-8">
          <span className="shrink-0 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[rgb(var(--am-blue-lit))] sm:w-[88px] sm:pt-[5px]">
            {when}
          </span>
          <p className="max-w-[72ch] text-[16px] leading-[1.55] text-[rgb(var(--am-body))]">
            {what}
          </p>
        </li>
      ))}
    </ol>
  );
}

/* ── 06 · the playbook ──────────────────────────────────────────────── */

type Move = { n: number; title: string; body: string; flag?: string };

const MOVES: Move[] = [
  {
    n: 1,
    title: "Inventory your crypto",
    body: "TLS, IPsec, SSH, certificates, code signing, Wi-Fi, identity. Record the algorithm in each, and its owner.",
    flag: "Flag: long-lived data and internet-facing systems first.",
  },
  {
    n: 2,
    title: "Move TLS to 1.3",
    body: "Turn on post-quantum settings where available. Use hybrid key exchange (RFC 10024). Strip weak curves.",
    flag: "Biggest reach, mostly config. No redesign.",
  },
  {
    n: 3,
    title: "Stand up PQ trust roots",
    body: "New certificate authorities and roots of trust. If you don't run them, push your provider.",
    flag: "Roots on RSA-3072 or P-384 at minimum.",
  },
  {
    n: 4,
    title: "Reissue certs, re-sign code",
    body: "Replace certificates on deprecated algorithms. Re-sign software, firmware and update packages.",
    flag: "Give every certificate a named owner.",
  },
  {
    n: 5,
    title: "Apply vendor updates",
    body: "Update to unlock PQC, then lock the product to the approved profile.",
    flag: "“Do not leave non-PQC defaults in place.”",
  },
  {
    n: 6,
    title: "Contain the rest",
    body: "Isolate what can't be upgraded. Watch live traffic for weak crypto. Plan the hardware refresh.",
    flag: "Stopgap allowed: move to CNSA 1.0 first.",
  },
];

/**
 * The six moves, in the NSA's order — which is also, usefully, the
 * order from cheapest to hardest. The rule under the grid says so,
 * because the ordering is the actionable part and a reader who treats
 * the list as a menu will start with the hardware refresh.
 *
 * Drawn as a numbered sequence under hairlines rather than as six
 * floating cards. A numbered list is already a strong shape; boxing
 * each item turned an ordered procedure into a menu of equal options,
 * which is exactly what the ordering is there to prevent.
 */
export function Playbook() {
  const [ref, inView] = useInView<HTMLDivElement>();

  return (
    <div ref={ref}>
      <ol className="grid gap-x-12 md:grid-cols-2 lg:grid-cols-3">
        {MOVES.map((m, i) => (
          <li
            key={m.n}
            className={`reveal ${inView ? "is-in" : ""} flex flex-col border-t border-[rgb(var(--am-hair)_/_0.14)] py-7`}
            style={{ transitionDelay: `${i * 60}ms` }}
          >
            <span
              className="text-[32px] font-semibold leading-none tracking-[-0.04em] tabular-nums"
              style={{ color: INK.teal }}
            >
              {String(m.n).padStart(2, "0")}
            </span>
            <h3 className="mt-5 text-[18px] font-semibold tracking-[-0.018em] text-[rgb(var(--am-title))]">
              {m.title}
            </h3>
            <p className="mt-3 text-[14.5px] leading-[1.5] text-[rgb(var(--am-body))]">{m.body}</p>
            {m.flag && (
              <p
                className="mt-auto border-l-2 pl-3.5 pt-0 text-[13.5px] font-medium leading-[1.45]"
                style={{ color: INK.coral, borderColor: FILL.coral, marginTop: "1.5rem" }}
              >
                {m.flag}
              </p>
            )}
          </li>
        ))}
      </ol>

      <div className="mt-8 flex items-center gap-4 border-t border-[rgb(var(--am-hair)_/_0.14)] pt-5">
        <span className="shrink-0 font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[rgb(var(--am-dim))]">
          Broadest reach, quickest win
        </span>
        <span
          aria-hidden="true"
          className="h-px flex-1"
          style={{
            background: "linear-gradient(to right, rgb(var(--am-teal)), rgb(var(--am-blue)))",
          }}
        />
        <span className="shrink-0 font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[rgb(var(--am-dim))]">
          Hardest, contain last
        </span>
      </div>
    </div>
  );
}

/* ── 07 · the deadline stack ────────────────────────────────────────── */

const Y0 = 2025;
const Y1 = 2035;
/** Where a year sits on the axis, 0–100. */
const at = (y: number) => ((y - Y0) / (Y1 - Y0)) * 100;

type Track =
  | { kind: "point"; label: string; year: number; note?: string }
  | { kind: "range"; label: string; from: number; to: number; note?: string }
  | { kind: "hatch"; label: string; from: number; to: number }
  | { kind: "steps"; label: string; years: number[] }
  | { kind: "marks"; label: string; marks: { year: number; filled: boolean; note: string }[] };

const GROUPS: { group: string; tracks: Track[] }[] = [
  {
    group: "National security systems (CNSA 2.0)",
    tracks: [
      { kind: "point", label: "New purchases must support it", year: 2027, note: "Jan 1, 2027 gate" },
      { kind: "range", label: "Software & firmware signing", from: 2025, to: 2030 },
      { kind: "range", label: "Networking (VPNs, routers)", from: 2026, to: 2030 },
      { kind: "range", label: "Web browsers, servers, cloud", from: 2025, to: 2033 },
      { kind: "range", label: "Operating systems", from: 2027, to: 2033 },
      { kind: "point", label: "All NSS quantum-resistant", year: 2035 },
    ],
  },
  {
    group: "US federal high-value systems (EO 14412)",
    tracks: [
      { kind: "point", label: "PQ key establishment", year: 2030, note: "Dec 31, 2030" },
      { kind: "point", label: "PQ signatures", year: 2031, note: "Dec 31, 2031" },
    ],
  },
  {
    group: "NIST IR 8547 (final, Oct 2026)",
    tracks: [{ kind: "hatch", label: "RSA & ECC: deprecated → disallowed", from: 2030, to: 2035 }],
  },
  {
    group: "UK NCSC",
    tracks: [{ kind: "steps", label: "Plan → priority systems → all", years: [2028, 2031, 2035] }],
  },
  {
    group: "Industry targets",
    tracks: [
      {
        kind: "marks",
        label: "Google, Cloudflare · Microsoft",
        marks: [
          { year: 2029, filled: true, note: "Google, Cloudflare 2029" },
          { year: 2033, filled: false, note: "Microsoft 2033" },
        ],
      },
    ],
  },
];

/**
 * Every deadline anyone has set, on one axis.
 *
 * Putting them on one axis is the argument: read separately they sound
 * like 2035, and read together the first hard gate is thirteen months
 * away. The dashed TODAY line is what makes that visible, so it is the
 * one element drawn in full-strength coral.
 *
 * The chart does not shrink below 760px. Eleven years of axis under a
 * 220px label column cannot honestly fit a phone, so it scrolls.
 */
export function DeadlineStack() {
  const [ref, inView] = useInView<HTMLDivElement>();

  const LABEL = "w-[224px] shrink-0 pr-4 text-[13.5px] leading-tight text-[rgb(var(--am-body))]";

  const dot = (left: number, filled = true) => (
    <span
      className="absolute top-1/2 h-[13px] w-[13px] -translate-x-1/2 -translate-y-1/2 rounded-full"
      style={{
        left: `${left}%`,
        background: filled ? FILL.coral : "rgb(var(--am-panel))",
        border: filled ? "none" : "1.5px solid rgb(var(--am-navy))",
      }}
    />
  );

  return (
    <div ref={ref}>
      {/* axis header */}
      <div className="flex items-end border-b border-[rgb(var(--am-hair)_/_0.5)] pb-2">
        <span className="w-[224px] shrink-0 pr-4 font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[rgb(var(--am-dim))]">
          Year (20xx)
        </span>
        <span className="relative h-5 flex-1">
          {Array.from({ length: 11 }).map((_, i) => {
            const y = Y0 + i;
            const major = y === 2027 || y === 2030 || y === 2033 || y === 2035;
            return (
              <span
                key={y}
                className={`absolute -translate-x-1/2 text-[12px] tabular-nums ${
                  major
                    ? "font-semibold text-[rgb(var(--am-title))]"
                    : "text-[rgb(var(--am-dim))]"
                }`}
                style={{ left: `${at(y)}%` }}
              >
                {String(y).slice(2)}
              </span>
            );
          })}
        </span>
      </div>

      <div className="relative">
        {/* TODAY. Dec 2026, which is a touch under the 27 gridline. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 top-0 w-px border-l border-dashed border-[rgb(var(--am-blue)_/_0.65)]"
          style={{ left: `calc(224px + (100% - 224px) * ${at(2026.92) / 100})` }}
        />

        {GROUPS.map((g) => (
          <div key={g.group} className="pt-6 first:pt-5">
            <p className="mb-1 font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[rgb(var(--am-dim))]">
              {g.group}
            </p>

            {g.tracks.map((t) => (
              <div key={t.label} className="flex items-center py-[7px]">
                <span className={LABEL}>{t.label}</span>

                <span className="relative h-[22px] flex-1">
                  {/* gridlines, one per year */}
                  {Array.from({ length: 11 }).map((_, i) => (
                    <span
                      key={i}
                      aria-hidden="true"
                      className="absolute bottom-0 top-0 w-px bg-[rgb(var(--am-hair)_/_0.05)]"
                      style={{ left: `${at(Y0 + i)}%` }}
                    />
                  ))}

                  {t.kind === "range" && (
                    <>
                      <span
                        className="am-run absolute top-1/2 h-[11px] -translate-y-1/2 rounded-full"
                        style={{
                          left: `${at(t.from)}%`,
                          width: inView ? `${at(t.to) - at(t.from)}%` : 0,
                          background: "rgb(var(--am-navy) / 0.25)",
                        }}
                      />
                      <span
                        className="absolute top-1/2 h-[11px] w-[11px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[1.5px] border-[rgb(var(--am-navy))] bg-[rgb(var(--am-panel))]"
                        style={{ left: `${at(t.from)}%` }}
                      />
                      {dot(at(t.to))}
                    </>
                  )}

                  {t.kind === "point" && (
                    <>
                      {dot(at(t.year))}
                      {t.note && (
                        <span
                          className="absolute top-1/2 -translate-y-1/2 whitespace-nowrap pl-3 text-[12.5px] font-semibold text-[rgb(var(--am-title))]"
                          style={{ left: `${at(t.year)}%` }}
                        >
                          {t.note}
                        </span>
                      )}
                    </>
                  )}

                  {t.kind === "hatch" && (
                    <>
                      <span
                        className="absolute top-1/2 h-[13px] -translate-y-1/2 rounded-[3px] border border-[rgb(var(--am-amber)_/_0.7)]"
                        style={{
                          left: `${at(t.from)}%`,
                          width: `${at(t.to) - at(t.from)}%`,
                          backgroundImage:
                            "repeating-linear-gradient(45deg, rgb(var(--am-amber) / 0.5) 0 2px, transparent 2px 6px)",
                        }}
                      />
                      <span
                        className="absolute top-1/2 h-[11px] w-[11px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[1.5px] border-[rgb(var(--am-amber))] bg-[rgb(var(--am-panel))]"
                        style={{ left: `${at(t.from)}%` }}
                      />
                      {dot(at(t.to))}
                    </>
                  )}

                  {t.kind === "steps" && (
                    <>
                      <span
                        className="absolute top-1/2 h-px -translate-y-1/2 bg-[rgb(var(--am-hair)_/_0.3)]"
                        style={{
                          left: `${at(t.years[0])}%`,
                          width: `${at(t.years[t.years.length - 1]) - at(t.years[0])}%`,
                        }}
                      />
                      {t.years.map((y, i) =>
                        i === t.years.length - 1 ? (
                          <React.Fragment key={y}>{dot(at(y))}</React.Fragment>
                        ) : (
                          <span
                            key={y}
                            className="absolute top-1/2 h-[11px] w-[11px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[1.5px] border-[rgb(var(--am-navy))] bg-[rgb(var(--am-panel))]"
                            style={{ left: `${at(y)}%` }}
                          />
                        )
                      )}
                    </>
                  )}

                  {t.kind === "marks" &&
                    t.marks.map((m) => (
                      <React.Fragment key={m.year}>
                        <span
                          className="absolute top-1/2 h-[12px] w-[12px] -translate-x-1/2 -translate-y-1/2 rotate-45"
                          style={{
                            left: `${at(m.year)}%`,
                            background: m.filled ? FILL.teal : "transparent",
                            border: m.filled ? "none" : "1.5px solid rgb(var(--am-title))",
                          }}
                        />
                        <span
                          className="absolute bottom-[18px] -translate-x-1/2 whitespace-nowrap text-[12px] font-semibold text-[rgb(var(--am-title))]"
                          style={{ left: `${at(m.year)}%` }}
                        >
                          {m.note}
                        </span>
                      </React.Fragment>
                    ))}
                </span>
              </div>
            ))}
          </div>
        ))}

        {/* The TODAY flag hangs off the bottom of the dashed line. */}
        <div className="flex items-center pt-2">
          <span className="w-[224px] shrink-0" />
          <span className="relative h-6 flex-1">
            <span
              className="absolute -translate-x-1/2 rounded-[5px] bg-[rgb(var(--am-blue))] px-2 py-[3px] font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-white"
              style={{ left: `${at(2026.92)}%` }}
            >
              Today
            </span>
          </span>
        </div>
      </div>

      {/* legend */}
      <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-3 border-t border-[rgb(var(--am-hair)_/_0.1)] pt-5 text-[12.5px] text-[rgb(var(--am-body))]">
        <span className="flex items-center gap-2">
          <span className="flex items-center">
            <span className="h-[11px] w-[11px] rounded-full border-[1.5px] border-[rgb(var(--am-navy))] bg-[rgb(var(--am-panel))]" />
            <span className="-ml-[2px] h-[9px] w-7 rounded-r-full bg-[rgb(var(--am-navy)_/_0.25)]" />
          </span>
          Support &amp; prefer from
        </span>
        <span className="flex items-center gap-2">
          <span className="h-[11px] w-[11px] rounded-full bg-[rgb(var(--am-blue))]" />
          Deadline / exclusive use
        </span>
        <span className="flex items-center gap-2">
          <span
            className="h-[11px] w-8 rounded-[3px] border border-[rgb(var(--am-amber)_/_0.7)]"
            style={{
              backgroundImage:
                "repeating-linear-gradient(45deg, rgb(var(--am-amber) / 0.5) 0 2px, transparent 2px 6px)",
            }}
          />
          Deprecated, still allowed
        </span>
        <span className="flex items-center gap-2">
          <span className="h-[11px] w-[11px] rotate-45 bg-[rgb(var(--am-teal))]" />
          Company&rsquo;s own target
        </span>
      </div>
    </div>
  );
}

/* ── 08 · NIST got stricter, and Cloudflare's share ─────────────────── */

export function NistStricter() {
  const rows: [React.ReactNode, string, React.ReactNode][] = [
    [
      <>
        112-bit
        <span className="block text-[12.5px] font-normal text-[rgb(var(--am-dim))]">
          RSA-2048, P-224
        </span>
      </>,
      "Deprecated after 2030, disallowed after 2035",
      "Unchanged",
    ],
    [
      <>
        128-bit and up
        <span className="block text-[12.5px] font-normal text-[rgb(var(--am-dim))]">
          RSA-3072, P-256, P-384, Ed25519
        </span>
      </>,
      "No deprecation step. Disallowed after 2035",
      <>
        <strong className="font-semibold" style={{ color: INK.coral }}>
          Deprecated after 2030
        </strong>
        , disallowed after 2035
      </>,
    ],
  ];

  return (
    <div>
      <h3 className="text-[16px] font-semibold tracking-[-0.01em] text-[rgb(var(--am-title))]">
        NIST quietly got stricter in its final plan
      </h3>
      <div className="am-panel mt-5 overflow-x-auto px-5 py-2 sm:px-6">
        <table className="w-full border-collapse text-left" style={{ minWidth: 460 }}>
          <thead>
            <tr>
              {["Key strength", "Nov 2024 draft", "Oct 27, 2026 final"].map((h) => (
                <th
                  key={h}
                  scope="col"
                  className="py-3 pr-5 align-bottom font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[rgb(var(--am-dim))] last:pr-0"
                >
                  {h}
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
                    className={`py-4 pr-5 align-top text-[14px] leading-[1.45] last:pr-0 ${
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
    </div>
  );
}

const PQ_SHARE: { value: number; display: string; when: string; what: string; tone: Tone }[] = [
  { value: 65, display: "65%+", when: "Apr 2026", what: "human traffic", tone: "pale" },
  { value: 67, display: "67%+", when: "Jun 2026", what: "browser traffic", tone: "teal" },
  { value: 73, display: "73%", when: "Dec 2026", what: "human traffic", tone: "teal" },
];

/** The one optimistic chart in the report, and the reason the deadline
 *  stack is not a doom chart: most of this traffic already moved. */
export function CloudflarePq() {
  const [ref, inView] = useInView<HTMLDivElement>();

  return (
    <div>
      <h3 className="text-[16px] font-semibold tracking-[-0.01em] text-[rgb(var(--am-title))]">
        Proof it&rsquo;s doable: PQ share of Cloudflare traffic
      </h3>
      <div ref={ref} className="am-panel mt-5 px-5 py-6 sm:px-6">
        <div className="flex items-end gap-5" style={{ height: 170 }}>
          {PQ_SHARE.map((b, i) => (
            <div key={b.when} className="flex h-full flex-1 flex-col justify-end">
              <span
                className="mb-2 text-center text-[22px] font-bold tabular-nums tracking-[-0.02em]"
                style={{ color: i === 2 ? INK.teal : "rgb(var(--am-title))" }}
              >
                {b.display}
              </span>
              <div
                className="am-grow w-full rounded-t-[6px]"
                style={{
                  background: FILL[b.tone],
                  opacity: b.tone === "teal" ? (i === 1 ? 0.65 : 1) : 1,
                  height: inView ? `${(b.value / 85) * 100}%` : 0,
                }}
              />
            </div>
          ))}
        </div>
        <div className="mt-3 flex gap-5 border-t border-[rgb(var(--am-hair)_/_0.3)] pt-3">
          {PQ_SHARE.map((b) => (
            <div key={b.when} className="flex-1 text-center">
              <span className="block text-[13px] text-[rgb(var(--am-body))]">{b.when}</span>
              <span className="mt-0.5 block text-[11.5px] text-[rgb(var(--am-dim))]">{b.what}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ── 09 · the procurement trap ──────────────────────────────────────── */

/**
 * Why this is a product problem: a system ordered today lands inside
 * the window its own signing deadline closes. The drawing is one
 * dashed arrow and one hatched block, because that is the entire
 * argument and anything more would decorate it.
 */
export function ProcurementTrap() {
  const [ref, inView] = useInView<HTMLDivElement>();

  const span = (y: number) => ((y - 2026) / 5) * 100;

  return (
    <div ref={ref}>
      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-[rgb(var(--am-hair)_/_0.1)] pb-3">
        <h3 className="text-[15px] font-semibold tracking-[-0.01em] text-[rgb(var(--am-title))]">
          The procurement trap
        </h3>
        <span className="text-[12.5px] text-[rgb(var(--am-dim))]">
          A system ordered today arrives right before the signing deadline
        </span>
      </div>

      <div className="-mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0">
        <div style={{ minWidth: 620 }}>
          {/* The 2026 and 2031 labels are centred on ticks at 0% and
              100%, so each hangs half its width past the track. The
              inset gives them that room instead of letting them trip a
              scrollbar at full width. */}
          <div className="relative mx-4 h-[150px]">
            {/* the deadline window */}
            <span
              className="absolute bottom-[42px] top-0 rounded-[6px] border border-[rgb(var(--am-blue)_/_0.4)]"
              style={{
                left: `${span(2030)}%`,
                width: `${span(2031) - span(2030)}%`,
                backgroundImage:
                  "repeating-linear-gradient(45deg, rgb(var(--am-blue) / 0.16) 0 3px, transparent 3px 8px)",
              }}
            >
              <span className="absolute inset-x-2 top-[26px] text-center text-[12.5px] font-semibold leading-[1.35] text-[rgb(var(--am-blue-lit))]">
                2030: NSS signing must be PQ-only
              </span>
            </span>

            {/* order placed */}
            <span
              className="absolute -translate-x-1/2 text-center"
              style={{ left: `${span(2026.95)}%`, top: 24 }}
            >
              <span className="block whitespace-nowrap text-[12.5px] text-[rgb(var(--am-dim))]">
                Dec 2026
              </span>
              <span className="block whitespace-nowrap text-[13.5px] font-semibold text-[rgb(var(--am-title))]">
                Order placed
              </span>
            </span>
            <span
              className="absolute h-[13px] w-[13px] -translate-x-1/2 rounded-full bg-[rgb(var(--am-title))]"
              style={{ left: `${span(2026.95)}%`, top: 74 }}
            />

            {/* the acquisition cycle */}
            <span
              className="absolute border-t-2 border-dashed border-[rgb(var(--am-hair)_/_0.45)]"
              style={{ left: `${span(2027)}%`, width: `${span(2028.45) - span(2027)}%`, top: 80 }}
            />
            <span
              className="absolute -translate-x-1/2 whitespace-nowrap text-[12.5px] text-[rgb(var(--am-body))]"
              style={{ left: `${(span(2027) + span(2028.45)) / 2}%`, top: 56 }}
            >
              18 to 36 month acquisition cycle
            </span>

            {/* delivery */}
            <span
              className="am-run absolute flex h-[34px] items-center justify-center rounded-[7px] bg-[rgb(var(--am-navy))] px-4"
              style={{
                left: `${span(2028.5)}%`,
                width: inView ? `${span(2030) - span(2028.5)}%` : 0,
                top: 63,
              }}
            >
              <span className="truncate text-[12.5px] font-semibold text-white">
                Delivered: mid-2028 to end of 2029
              </span>
            </span>

            {/* axis */}
            <span className="absolute inset-x-0 bottom-[30px] h-px bg-[rgb(var(--am-hair)_/_0.5)]" />
            {[2026, 2027, 2028, 2029, 2030, 2031].map((y) => (
              <React.Fragment key={y}>
                <span
                  aria-hidden="true"
                  className="absolute bottom-[26px] h-[7px] w-px bg-[rgb(var(--am-hair)_/_0.35)]"
                  style={{ left: `${span(y)}%` }}
                />
                <span
                  className="absolute bottom-[6px] -translate-x-1/2 text-[12px] tabular-nums text-[rgb(var(--am-dim))]"
                  style={{ left: `${span(y)}%` }}
                >
                  {y}
                </span>
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── 10 · my read ───────────────────────────────────────────────────── */

const READ: [string, string][] = [
  [
    "AI is now in the threat model",
    "This time, the NSA's push cites what AI found, not what quantum hardware did. As models get better at math, expect more of this.",
  ],
  [
    "Agility beats the “right” algorithm",
    "The NSA asks for spare processing, memory and capacity for future algorithm updates. Plan to swap algorithms, not pick them once.",
  ],
  [
    "The work is boring. Start anyway.",
    "Inventory, TLS 1.3, certificates. No breakthrough needed. Teams that start now won't be the ones replacing hardware in 2030.",
  ],
];

/**
 * Three takes, set as a numbered editorial list.
 *
 * These are the only opinions on the page, so they are the one place
 * the type is allowed to get loud: a 56px numeral per item, which also
 * makes it obvious at a glance that this section is me rather than the
 * NSA.
 */
export function MyRead() {
  const [ref, inView] = useInView<HTMLOListElement>();

  return (
    <ol ref={ref} className="grid gap-x-12 lg:grid-cols-3">
      {READ.map(([title, body], i) => (
        <li
          key={title}
          className={`reveal ${inView ? "is-in" : ""} border-t-2 py-7`}
          style={{ transitionDelay: `${i * 80}ms`, borderColor: FILL.coral }}
        >
          <span
            className="block text-[56px] font-semibold leading-[0.85] tracking-[-0.05em] tabular-nums"
            style={{ color: `rgb(var(--am-blue) / 0.26)` }}
          >
            {String(i + 1).padStart(2, "0")}
          </span>
          <h3 className="mt-6 text-[19px] font-semibold tracking-[-0.02em] text-[rgb(var(--am-title))]">
            {title}
          </h3>
          <p className="mt-3 text-[15px] leading-[1.55] text-[rgb(var(--am-body))]">{body}</p>
        </li>
      ))}
    </ol>
  );
}

const VENDOR: string[] = [
  "Which products support ML-KEM and ML-DSA today, and which by when?",
  "Can firmware signing move to LMS, XMSS or ML-DSA by update, or does it need new hardware?",
  "Do you support hybrid post-quantum key exchange in TLS 1.3?",
  "Is there spare CPU and memory for future algorithm updates?",
  "Are your post-quantum implementations independently validated?",
];

/**
 * The five questions, as a closing list rather than a tinted callout
 * box. The teal rule and the heading are enough to mark it as the
 * takeaway; a filled panel at the end of the page just reads as a
 * newsletter sign-up.
 */
export function VendorQuestions() {
  return (
    <div className="border-t-2 pt-8" style={{ borderColor: FILL.teal }}>
      <h3 className="am-display text-[clamp(1.5rem,2.8vw,2rem)]">
        Five questions to send every vendor
      </h3>
      <ol className="mt-8 grid gap-x-12 gap-y-0 sm:grid-flow-col sm:grid-rows-3">
        {VENDOR.map((q, i) => (
          <li
            key={q}
            className="flex gap-5 border-b border-[rgb(var(--am-hair)_/_0.1)] py-4 last:border-b-0 sm:[&:nth-child(3)]:border-b-0 sm:last:border-b-0"
          >
            <span
              className="shrink-0 pt-[2px] font-mono text-[12px] font-semibold tabular-nums"
              style={{ color: INK.teal }}
            >
              {String(i + 1).padStart(2, "0")}
            </span>
            <p className="text-[15.5px] leading-[1.5] text-[rgb(var(--am-body))]">{q}</p>
          </li>
        ))}
      </ol>
      <p className="mt-6 text-[13px] text-[rgb(var(--am-dim))]">
        Mine, not the NSA&rsquo;s &mdash; built from its points on agility, firmware and validated
        products.
      </p>
    </div>
  );
}

/* ── masthead ───────────────────────────────────────────────────────── */

const STATS: [React.ReactNode, string, string][] = [
  [
    <>
      2<sup>1000</sup>
    </>,
    "operations the AI-found attack needs at real ML-KEM sizes",
    "Anthropic paper, via AI Weekly",
  ],
  ["6", "actions in the NSA's new “push toward post-quantum” playbook", "NSA, Dec 1, 2026"],
  ["2027", "from Jan 1, new national security system purchases must support CNSA 2.0", "NSA CNSA 2.0 FAQ"],
  ["73%", "of human traffic to Cloudflare is already post-quantum encrypted", "Cloudflare, Dec 2026"],
];

/**
 * The four numbers the report opens on, in its own order.
 *
 * They used to be four tinted cards. Four pastel rectangles announce
 * that there are four cards; four numerals at 54px on an open ground
 * announce the numbers, which is the only thing the row is for. The
 * colour still runs coral (the scary ones) to teal (the doable ones).
 */
export function StatRow() {
  const tones: Tone[] = ["coral", "navy", "navy", "teal"];

  return (
    <NumberRow
      items={STATS.map(([value, what, source], i) => ({
        value,
        what,
        source,
        ink: INK[tones[i]],
      }))}
    />
  );
}

/**
 * The hero plate.
 *
 * The AI Mode report's hero draws its mechanism; this one draws its
 * argument, which is a race rather than a pipeline. A model on the left
 * emits machine-checked proofs faster and faster; a standard in the
 * middle is fixed in place; a gate on the right is dated and does not
 * move. The thing between them — the gap a team has to close — is the
 * only element in solid white.
 */
export function HeroPlate() {
  return (
    <div className="relative overflow-hidden rounded-[26px] bg-[rgb(var(--am-blue))]">
      <svg
        viewBox="0 0 1200 368"
        className="w-full"
        role="img"
        aria-label="An AI model produces machine-checked proofs against a fixed standard while a dated migration gate approaches"
      >
        <title>Why the deadline moved</title>

        <defs>
          <pattern id="pq-hero-grid" width="48" height="48" patternUnits="userSpaceOnUse">
            <path d="M 48 0 L 0 0 0 48" fill="none" stroke="#fff" strokeWidth="1" opacity="0.07" />
          </pattern>
          <linearGradient id="pq-hero-wash" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fff" stopOpacity="0.12" />
            <stop offset="65%" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
        </defs>

        <rect width="1200" height="368" fill="url(#pq-hero-grid)" />
        <rect width="1200" height="368" fill="url(#pq-hero-wash)" />

        {/* Everything is drawn on its own coordinates and then lifted as
            one group, so the plate crops to the drawing instead of
            leaving a band of empty coral under it. */}
        <g transform="translate(0,-78)">
        {/* the model */}
        <g>
          <rect
            x="56"
            y="176"
            width="252"
            height="168"
            rx="20"
            fill="#fff"
            fillOpacity="0.14"
            stroke="#fff"
            strokeOpacity="0.5"
          />
          <text x="84" y="214" fill="#fff" fillOpacity="0.72" fontSize="12" letterSpacing="1.6">
            AN UNRELEASED MODEL
          </text>
          <text x="84" y="252" fill="#fff" fontSize="21" fontWeight="600">
            4 papers, 541 pages
          </text>
          <text x="84" y="282" fill="#fff" fontSize="21" fontWeight="600">
            322 proofs, machine-
          </text>
          <text x="84" y="312" fill="#fff" fontSize="21" fontWeight="600">
            checked in Lean 4
          </text>
        </g>

        {/* proofs streaming out, each one shorter than the last: the
            search is getting cheaper, which is the whole worry */}
        {[0, 1, 2, 3, 4].map((i) => {
          const y = 150 + i * 56;
          return (
            <g key={i}>
              <path
                d={`M 308 260 C 356 260, 358 ${y + 16}, 404 ${y + 16}`}
                fill="none"
                stroke="#fff"
                strokeOpacity="0.4"
                strokeWidth="1.6"
                strokeDasharray="5 6"
              />
              <rect
                x="404"
                y={y}
                width={168 - i * 18}
                height="32"
                rx="9"
                fill="#fff"
                fillOpacity="0.13"
                stroke="#fff"
                strokeOpacity="0.32"
              />
              <rect
                x="420"
                y={y + 13}
                width={104 - i * 16}
                height="7"
                rx="3.5"
                fill="#fff"
                fillOpacity="0.55"
              />
            </g>
          );
        })}

        <text x="490" y="128" fill="#fff" fillOpacity="0.72" fontSize="12" letterSpacing="1.6" textAnchor="middle">
          NEW MATH, FASTER EACH TIME
        </text>

        {/* the standard, fixed */}
        <g>
          <rect
            x="640"
            y="176"
            width="208"
            height="168"
            rx="20"
            fill="#fff"
            fillOpacity="0.1"
            stroke="#fff"
            strokeOpacity="0.4"
            strokeDasharray="7 7"
          />
          <text x="664" y="214" fill="#fff" fillOpacity="0.72" fontSize="12" letterSpacing="1.6">
            THE STANDARD
          </text>
          <text x="664" y="252" fill="#fff" fontSize="21" fontWeight="600">
            ML-KEM
          </text>
          <text x="664" y="282" fill="#fff" fontSize="21" fontWeight="600">
            ML-DSA
          </text>
          <text x="664" y="318" fill="#fff" fillOpacity="0.72" fontSize="14">
            Still holding. Still fixed.
          </text>
        </g>

        {/* the gap: the only solid white on the plate */}
        <g>
          <path d="M 868 260 L 962 260" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M 950 250 L 964 260 L 950 270 Z" fill="#fff" />
          <text x="915" y="238" fill="#fff" fontSize="12" letterSpacing="1.6" textAnchor="middle">
            YOUR MOVE
          </text>
        </g>

        {/* the gate */}
        <g>
          <rect x="986" y="156" width="158" height="208" rx="20" fill="#fff" fillOpacity="0.95" />
          <text x="1065" y="200" fill="rgb(200,62,28)" fontSize="12" letterSpacing="1.6" textAnchor="middle">
            JAN 1
          </text>
          <text x="1065" y="262" fill="rgb(26,38,62)" fontSize="54" fontWeight="700" textAnchor="middle">
            2027
          </text>
          <text x="1065" y="300" fill="rgb(74,85,104)" fontSize="14" textAnchor="middle">
            New NSS buys
          </text>
          <text x="1065" y="322" fill="rgb(74,85,104)" fontSize="14" textAnchor="middle">
            must support
          </text>
          <text x="1065" y="344" fill="rgb(74,85,104)" fontSize="14" textAnchor="middle">
            CNSA 2.0
          </text>
        </g>
        </g>
      </svg>
    </div>
  );
}
