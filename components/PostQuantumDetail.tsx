"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUp, Check, Link2, Linkedin } from "lucide-react";
import { FaXTwitter } from "react-icons/fa6";

import { Nav } from "@/components/home/Nav";
import { SiteFooter } from "@/components/home/SiteFooter";
import { blogPosts, type BlogPost } from "@/data/blogPosts";
import { B, Bullets, Measure, Prose, Rail, SideNote, Src } from "@/components/aimode/Chrome";
import { Aside, Figure, Heading, PullQuote, SectionMark, Table } from "@/components/postquantum/Chrome";
import {
  CloudflarePq,
  DeadlineStack,
  GalacticScale,
  HeroPlate,
  IsIsnt,
  MyRead,
  NistStricter,
  PaperStats,
  Playbook,
  PriorArt,
  ProcurementTrap,
  StatRow,
  Timeline,
  Tldr,
  VendorQuestions,
} from "@/components/postquantum/Figures";

/**
 * "Post-quantum is now post-AI".
 *
 * The second five-page research report on this site, and it ships the
 * same way the first one does: as its own page rather than as markdown,
 * because thirteen charts, five tables and a sources list have nowhere
 * to live in an essay template.
 *
 * It reuses the AI Mode report's layout wholesale — `Measure`, `Rail`,
 * `FigureBlock` and the rest come from `components/aimode/Chrome`, not
 * from a copy of them. The two posts are the same KIND of document, so
 * the two measures, the offset figure band, the numbered headings and
 * the figure captions are shared code and stay in step by construction.
 *
 * What is NOT shared is the palette: `.pq` beside `.am` re-points the
 * accent to the report's coral, navy and teal on cream. Everything in
 * the components still reads `--am-blue`, and gets coral.
 *
 * Seven sections instead of eight, because the report has seven. The
 * rail, the progress bar and the section bar all read `SECTIONS`, so
 * that is the only place the count is written down.
 *
 * Every number, quote, date, caveat and hedge is the report's,
 * unchanged — including the ones that say nobody has explained this
 * yet.
 */

const SECTIONS = [
  { id: "timeline", short: "16 days, start to alarm", kicker: "The timeline" },
  { id: "trigger", short: "What the AI found", kicker: "The trigger" },
  { id: "reaction", short: "What everyone said", kicker: "The reaction" },
  { id: "playbook", short: "The NSA's six moves", kicker: "The playbook" },
  { id: "deadlines", short: "2027, not 2035", kicker: "The deadline stack" },
  { id: "product", short: "A product problem", kicker: "The product angle" },
  { id: "read", short: "My read", kicker: "My read" },
] as const;

const SOURCES: [string, string][] = [
  ["NSA — post-quantum cryptography guidance", "https://www.nsa.gov/Cybersecurity/Post-Quantum-Cryptography/"],
  ["NSA — press releases and statements", "https://www.nsa.gov/Press-Room/Press-Releases-Statements/"],
  ["NIST IR 8547 — transition to post-quantum standards", "https://csrc.nist.gov/pubs/ir/8547/final"],
  ["CISA — quantum readiness", "https://www.cisa.gov/quantum"],
  ["UK NCSC — PQC migration timelines", "https://www.ncsc.gov.uk/guidance/pqc-migration-timelines"],
  ["Australian Signals Directorate — cyber.gov.au", "https://www.cyber.gov.au/"],
  ["Anthropic — research", "https://www.anthropic.com/research"],
  ["Cloudflare Radar — post-quantum adoption", "https://radar.cloudflare.com/adoption-and-usage"],
  ["Cloudflare — the blog", "https://blog.cloudflare.com/"],
  ["The Hacker News", "https://thehackernews.com/"],
  ["The Register", "https://www.theregister.com/"],
  ["postquantum.com", "https://postquantum.com/"],
];

/* ── section shell ──────────────────────────────────────────────────── */

function Section({
  n,
  title,
  refCallback,
  children,
}: {
  /** 1-based, and also the index into SECTIONS: the id and the badge
   *  kicker are read from there so they cannot drift from the rail. */
  n: number;
  title: React.ReactNode;
  refCallback: (node: HTMLElement | null) => void;
  children: React.ReactNode;
}) {
  const section = SECTIONS[n - 1];

  return (
    <section ref={refCallback} id={section.id} className="scroll-mt-24 pt-14 lg:pt-20">
      <Measure>
        {/* The section mark goes in the rail, which the layout otherwise
            leaves empty for the whole article. The negative top margin
            hangs the numeral's cap height level with the heading's. */}
        <Rail
          aside={
            <div className="lg:-mt-3">
              <SectionMark n={n}>{section.kicker}</SectionMark>
            </div>
          }
        >
          <Heading>{title}</Heading>
          <div className="mt-7 space-y-6">{children}</div>
        </Rail>
      </Measure>
    </section>
  );
}

/** Text that belongs to a figure but is not the figure. Sits in the
 *  figure's band, not the argument column. */
function FigureAside({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto w-full max-w-[var(--am-fig)] px-5 sm:px-8">{children}</div>;
}

/**
 * A one-word verdict in a table cell, coloured by what it means rather
 * than by which column it is in: teal for "no problem here", amber for
 * "some", coral for "this is the thing to act on", grey for a
 * non-answer. The reaction table is seven rows of these and the colour
 * is the only way to read it at a glance.
 *
 * A function rather than inline markup so the cell is one token in the
 * row literal, which keeps the table readable as a table.
 */
function verdict(text: string, tone: "teal" | "amber" | "coral" | "dim") {
  const ink = {
    teal: "rgb(var(--am-teal))",
    amber: "rgb(var(--am-amber))",
    coral: "rgb(var(--am-blue-lit))",
    dim: "rgb(var(--am-dim))",
  }[tone];

  return (
    <span className={tone === "dim" ? "" : "font-semibold"} style={{ color: ink }}>
      {text}
    </span>
  );
}

/** The post-quantum algorithm a job moves to, set in teal: the whole
 *  point of that table is which column is the destination. */
function pqc(name: string) {
  return (
    <strong className="font-semibold" style={{ color: "rgb(var(--am-teal))" }}>
      {name}
    </strong>
  );
}

/* ── the rail ───────────────────────────────────────────────────────── */

function Contents() {
  return (
    <nav aria-label="Contents">
      <span className="am-kicker">Contents</span>
      <ol className="mt-5 space-y-px">
        {SECTIONS.map((s, i) => (
          <li key={s.id}>
            <a
              href={`#${s.id}`}
              className="flex gap-3 rounded-lg py-1.5 pl-2 pr-2 text-[13.5px] leading-snug text-[rgb(var(--am-body))] transition-colors hover:bg-[rgb(var(--am-blue)_/_0.1)] hover:text-[rgb(var(--am-title))]"
            >
              <span className="tabular-nums text-[rgb(var(--am-blue-lit))]">{i + 1}</span>
              {s.short}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

function SectionBar({ active, shown }: { active: number; shown: boolean }) {
  return (
    <div
      className={`fixed inset-x-0 top-0 z-40 px-4 pt-3 transition-all duration-300 ${
        shown ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-full opacity-0"
      }`}
    >
      <div className="am-panel mx-auto flex max-w-[640px] items-center gap-3 py-2 pl-4 pr-2 backdrop-blur">
        <span className="shrink-0 text-[12px] font-semibold tabular-nums text-[rgb(var(--am-blue-lit))]">
          {active + 1}/{SECTIONS.length}
        </span>
        <span className="truncate text-[13.5px] tracking-[-0.01em] text-[rgb(var(--am-title))]">
          {SECTIONS[active]?.short}
        </span>

        <nav aria-label="Sections" className="ml-auto flex shrink-0 items-center gap-1">
          {SECTIONS.map((s, i) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              aria-label={`${i + 1}. ${s.short}`}
              aria-current={i === active ? "true" : undefined}
              className="group flex h-6 w-4 items-center justify-center"
            >
              <span
                className={`h-[6px] w-[6px] rounded-full transition-colors ${
                  i === active
                    ? "bg-[rgb(var(--am-blue))]"
                    : "bg-[rgb(var(--am-hair)_/_0.22)] group-hover:bg-[rgb(var(--am-blue-lit))]"
                }`}
              />
            </a>
          ))}
        </nav>
      </div>
    </div>
  );
}

/** The share row. The URL is the canonical one rather than
 *  `window.location`, which would differ between server and client and
 *  would share a localhost link out of a dev build. */
function ShareRow({ title, url }: { title: string; url: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* Clipboard refused: the URL is in the address bar either way. */
    }
  };

  const cls =
    "flex h-9 w-9 items-center justify-center rounded-full text-[rgb(var(--am-dim))] transition-colors hover:bg-[rgb(var(--am-hair)_/_0.08)] hover:text-[rgb(var(--am-title))]";

  return (
    <div className="flex items-center gap-1">
      <a
        className={cls}
        aria-label="Share on LinkedIn"
        href={`https://www.linkedin.com/shareArticle?mini=true&url=${encodeURIComponent(url)}&title=${encodeURIComponent(title)}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        <Linkedin className="h-[17px] w-[17px]" />
      </a>
      <a
        className={cls}
        aria-label="Share on X"
        href={`https://x.com/intent/post?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        <FaXTwitter className="h-[16px] w-[16px]" />
      </a>
      <button type="button" onClick={copy} className={cls} aria-label="Copy link to this post">
        {copied ? <Check className="h-[17px] w-[17px]" /> : <Link2 className="h-[17px] w-[17px]" />}
      </button>
    </div>
  );
}

/* ── the page ───────────────────────────────────────────────────────── */

export function PostQuantumDetail({ post }: { post: BlogPost }) {
  const [progress, setProgress] = useState(0);
  const [active, setActive] = useState(0);
  const [showTop, setShowTop] = useState(false);
  const [railOn, setRailOn] = useState(false);
  const secRefs = useRef<(HTMLElement | null)[]>([]);
  const articleRef = useRef<HTMLDivElement | null>(null);

  const related = useMemo(
    () =>
      blogPosts
        .filter((p) => p.id !== post.id && !p.comingSoon)
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .slice(0, 3),
    [post.id]
  );

  // One rAF-coalesced reader for the progress bar, the section bar and
  // the back-to-top button. A setState per scroll event would re-render
  // thirteen charts dozens of times a second.
  useEffect(() => {
    let frame = 0;

    const read = () => {
      frame = 0;

      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? Math.min(100, Math.round((window.scrollY / max) * 100)) : 0;
      setProgress((prev) => (prev === pct ? prev : pct));
      setShowTop(window.scrollY > 900);

      const line = window.innerHeight / 3;
      let next = 0;
      secRefs.current.forEach((node, i) => {
        if (node && node.getBoundingClientRect().top <= line) next = i;
      });
      setActive((prev) => (prev === next ? prev : next));

      const box = articleRef.current?.getBoundingClientRect();
      const on = Boolean(box && box.top < 160 && box.bottom > window.innerHeight * 0.5);
      setRailOn((prev) => (prev === on ? prev : on));
    };

    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(read);
    };

    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const published = new Date(post.date).toLocaleDateString("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  // Hard-coded rather than read from `lib/seo`, which touches `fs` and
  // so cannot be imported into a client component.
  const canonical = `https://kartikbhalerao.in/blog/${post.slug}`;

  return (
    <div className="am pq min-h-screen w-full overflow-x-clip">
      <div
        aria-hidden="true"
        className="fixed inset-x-0 top-0 z-50 h-[2px] origin-left bg-[rgb(var(--am-blue))]"
        style={{ transform: `scaleX(${progress / 100})` }}
      />

      <div className="[&>header]:!px-5 sm:[&>header]:!px-8">
        <Nav width={1340} />
      </div>

      <SectionBar active={active} shown={railOn} />

      <main>
        {/* ── masthead ───────────────────────────────────────────── */}
        {/* The report's own dateline: what this is, and how fresh it
            is. A teardown of a two-day-old advisory lives or dies on
            the second half of that, so it goes above the title rather
            than in the byline. */}
        <Measure className="pt-10">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-b border-[rgb(var(--am-hair)_/_0.14)] pb-4">
            <span className="am-kicker text-[rgb(var(--am-title))]">
              Teardown &middot; Post-quantum security
            </span>
            <span className="am-kicker">Data as of Dec 3, 2026</span>
          </div>
        </Measure>

        <Measure className="pt-12 lg:pt-16">
          <Rail
            aside={
              <div>
                <Link
                  href="/blog"
                  className="group mb-10 inline-flex items-center gap-1.5 text-[13.5px] text-[rgb(var(--am-dim))] transition-colors hover:text-[rgb(var(--am-title))]"
                >
                  <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" />
                  All writing
                </Link>

                <div className="flex items-center gap-3.5">
                  <Image
                    src="/kartik.webp"
                    alt=""
                    width={44}
                    height={44}
                    className="h-11 w-11 rounded-full object-cover"
                  />
                  <span>
                    <span className="block text-[15px] font-medium text-[rgb(var(--am-title))]">
                      Kartik Bhalerao
                    </span>
                    <span className="block text-[13.5px] text-[rgb(var(--am-dim))]">
                      {published} &middot; {post.readTime}
                    </span>
                  </span>
                </div>

                <div className="mt-5 -ml-2">
                  <ShareRow title={post.title} url={canonical} />
                </div>
              </div>
            }
          >
            {/* The highlight is on the second half because that is the
                turn in the sentence — the story is not that this is
                about post-quantum, it is that the reason changed. */}
            <h1 className="am-display max-w-[15ch] text-[clamp(2.6rem,6.4vw,4.6rem)] leading-[1.06]">
              Post-quantum is now{" "}
              <span className="box-decoration-clone bg-[rgb(var(--am-blue))] px-2.5 py-0.5 text-white">
                post-AI.
              </span>
            </h1>

            <p className="mt-9 max-w-[56ch] text-[clamp(1.1rem,1.6vw,1.3rem)] leading-[1.45] tracking-[-0.015em] text-[rgb(var(--am-body))]">
              On Dec 2, the NSA told the owners of America&rsquo;s most sensitive systems to speed
              up their move to post-quantum cryptography. The new reason wasn&rsquo;t a quantum
              computer. It was AI.
            </p>
          </Rail>
        </Measure>

        <Measure className="mt-14 lg:mt-20">
          <HeroPlate />
        </Measure>

        <Measure className="mt-14 lg:mt-20">
          <StatRow />
        </Measure>

        <Measure className="pt-20 lg:pt-28">
          <Rail aside={<Contents />}>
            <Prose>
              <p>
                The advisory is dated <B>Dec 1, 2026</B> and the press release landed a day later:
                move to post-quantum cryptography <B>immediately</B>. What makes it unusual is the
                reason given. Not a working quantum computer — nobody has one. The NSA cites
                &ldquo;recent discoveries&rdquo; from frontier AI companies, plural, and has not
                named them all.
              </p>
              <p>
                Here is what happened, what it is and is not, what every agency and vendor actually
                said, and the six things the NSA wants done. The short version: nothing deployed is
                at risk today, and the deadline that matters is thirteen months away rather than
                nine years.
              </p>
            </Prose>
          </Rail>
        </Measure>

        {/* The seven sections. Wrapped so the section bar can tell
            whether any of them is on screen. */}
        <div ref={articleRef}>
          {/* ── 1 ────────────────────────────────────────────────── */}
          <Section
            n={1}
            refCallback={(el) => {
              secRefs.current[0] = el;
            }}
            title="Sixteen days from a private review to a public alarm"
          >
            <Bullets
              items={[
                <>
                  <B>Nov 16:</B> a new panel of independent cryptographers (CIRG) receives the AI
                  findings for review. Nothing is public.
                </>,
                <>
                  <B>Nov 30:</B> Anthropic posts four lattice papers credited to an unreleased
                  Claude model, with machine-checked proofs.
                </>,
                <>
                  <B>Dec 1 and 2:</B> the NSA advisory is dated, then the press release and a joint
                  NSA, ONCD and CISA statement follow. By that evening Amazon, Anthropic, Apple,
                  Cloudflare, Google, Microsoft, OpenAI and Oracle are all behind it.
                </>,
              ]}
            />
          </Section>

          <Figure
            n={1}
            label="The sixteen days"
            caption="Review, publication, advisory and industry backing, drawn to scale."
            source={
              <>
                NSA press release and advisory; The Hacker News, Dec 3, 2026. Nov 16 to Dec 2 = 16
                days.
              </>
            }
          >
            <Timeline />
          </Figure>

          <Figure
            n={2}
            label="TL;DR"
            caption="The short version, in the report's own three columns."
            band={false}
          >
            <Tldr />
          </Figure>

          {/* ── 2 ────────────────────────────────────────────────── */}
          <Section
            n={2}
            refCallback={(el) => {
              secRefs.current[1] = el;
            }}
            title="What the AI actually found, and what it didn't"
          >
            <Prose>
              <p>
                On Nov 30, Anthropic published research credited to an internal, unreleased Claude
                model: a new quantum algorithm against the math behind <B>ML-KEM</B> and{" "}
                <B>ML-DSA</B>, the two main US post-quantum standards. Four papers, 541 pages, and
                322 statements checked by machine in Lean 4 rather than asserted.
              </p>
              <p>
                The result is real and it is also, in the authors&rsquo; own word,{" "}
                <B>galactic</B>: at the key sizes anyone actually ships, it needs on the order of
                2<sup>1000</sup> operations. For scale, 2<sup>128</sup> is the security level the
                industry already treats as unbreakable, and there are roughly 2<sup>266</sup> atoms
                in the observable universe.
              </p>
            </Prose>
          </Section>

          <Figure
            n={3}
            label="The papers, by the numbers"
            caption="What the model produced, and how much of it was machine-checked."
            source="SteamDB and The Intelligent, Dec 1, 2026, reporting on Anthropic's GitHub release."
            band={false}
          >
            <PaperStats />
          </Figure>

          <Figure
            n={4}
            label="How big is galactic"
            caption="Work needed at standard key sizes, against two reference points."
            source={
              <>
                Anthropic paper, via AI Weekly. 10^80 &asymp; 2^266; 1000 &minus; 266 = 734.
              </>
            }
          >
            <GalacticScale />
          </Figure>

          <Figure
            n={5}
            label="What it is, what it isn't"
            caption="The four things the result is, and the four it is being mistaken for."
            band={false}
          >
            <IsIsnt />
          </Figure>

          <Measure className="mt-14">
            <Rail>
              <Aside title="Nobody has explained the rest of it">
                <p>
                  No official statement names the affected algorithms, the companies that disclosed,
                  or what was found. The NSA says &ldquo;discoveries&rdquo; from frontier AI
                  companies — plural — and the published lattice papers are one of them. Treat the
                  gap as a gap, not as evidence either way.
                </p>
              </Aside>
            </Rail>
          </Measure>

          <Figure
            n={6}
            label="Prior art"
            caption="This is the second time in five months an AI model has produced a cryptanalytic result."
            source="The Hacker News, Dec 3, 2026."
            band={false}
          >
            <PriorArt />
          </Figure>

          {/* The one unexplained line in the story, set at the size of a
              section heading. It sits in the argument column rather than
              the figure band, so it reads as part of the writing. */}
          <Measure className="mt-16 lg:mt-24">
            <Rail
              aside={
                <p className="text-[14px] leading-[1.55] text-[rgb(var(--am-dim))]">
                  Asked on X whether RSA-2048 had been cracked, Cloudflare&rsquo;s CEO did not say
                  no.
                </p>
              }
            >
              <PullQuote attribution="Matthew Prince, Cloudflare co-founder and CEO">
                &ldquo;There are things worse than that.&rdquo;
              </PullQuote>
            </Rail>
          </Measure>

          {/* ── 3 ────────────────────────────────────────────────── */}
          <Section
            n={3}
            refCallback={(el) => {
              secRefs.current[2] = el;
            }}
            title="Everyone agrees there is no danger today, and everyone says move faster anyway"
          >
            <Bullets
              items={[
                <>
                  Seven bodies responded in two days. On the question of today&rsquo;s risk they
                  agree: <B>none, or small</B>. On what to do about it, all but one say speed up.
                </>,
                <>
                  The UK NCSC is the outlier and it is the useful one: advice unchanged, high-value
                  systems should finish top-priority work by <B>Jan 1, 2031</B>. A deadline nobody
                  moved is still a deadline.
                </>,
                <>
                  CIRG&rsquo;s framing is the one worth repeating: delay keeps you on algorithms
                  that are <B>much easier to break</B> than the ones being argued about.
                </>,
              ]}
            />
          </Section>

          <Figure
            n={7}
            label="Who said what"
            caption="Threat to deployed crypto today, against the advice each body gave."
            source="NSA press release; The Hacker News and The Register, Dec 2 to 3, 2026."
          >
            <Table
              minWidth={780}
              head={["Who", "Threat to deployed crypto today?", "Speed up migration?", "What they said"]}
              rows={[
                [
                  <>
                    Anthropic
                    <span className="block text-[12.5px] font-normal text-[rgb(var(--am-dim))]">
                      authors of the papers
                    </span>
                  </>,
                  verdict("None", "teal"),
                  verdict("Yes", "coral"),
                  "No practical, real-world consequences. Co-signed the industry call to migrate as soon as possible.",
                ],
                [
                  <>
                    CIRG
                    <span className="block text-[12.5px] font-normal text-[rgb(var(--am-dim))]">
                      independent cryptographers
                    </span>
                  </>,
                  verdict("Small", "amber"),
                  verdict("Yes", "coral"),
                  "Impact on ML-KEM and ML-DSA is small. Delay keeps you on algorithms that are much easier to break.",
                ],
                [
                  "Cloudflare",
                  verdict("None", "teal"),
                  verdict("Yes", "coral"),
                  "The research doesn't affect deployed systems. 73% of human traffic is already PQ-encrypted.",
                ],
                [
                  "UK NCSC",
                  verdict("None", "teal"),
                  verdict("No change", "dim"),
                  "Advice unchanged. High-value systems should finish top-priority work by Jan 1, 2031.",
                ],
                [
                  <>
                    NSA + ONCD + CISA
                    <span className="block text-[12.5px] font-normal text-[rgb(var(--am-dim))]">
                      joint statement
                    </span>
                  </>,
                  verdict("Not immediate", "amber"),
                  verdict("Yes", "coral"),
                  <>
                    No &ldquo;immediate and widespread threat&rdquo;, but infrastructure must be
                    upgraded expeditiously.
                  </>,
                ],
                [
                  "Australia's ASD",
                  verdict("Not stated", "dim"),
                  verdict("Yes", "coral"),
                  "Keep going, speed up high-risk uses, and build the ability to swap algorithms fast.",
                ],
                [
                  "NSA advisory",
                  verdict("Significant", "coral"),
                  verdict("Now", "coral"),
                  <>&ldquo;Immediately accelerate the transition to post-quantum cryptography.&rdquo;</>,
                ],
              ]}
            />
          </Figure>

          {/* ── 4 ────────────────────────────────────────────────── */}
          <Section
            n={4}
            refCallback={(el) => {
              secRefs.current[3] = el;
            }}
            title="The NSA's six moves, in the order it wants them"
          >
            <Bullets
              items={[
                <>
                  The order is not arbitrary. It runs from <B>broadest reach for least work</B> —
                  an inventory, then TLS 1.3 with hybrid key exchange, which is mostly
                  configuration — to the hardware you cannot upgrade and have to isolate.
                </>,
                <>
                  Two lines in it are doing more work than they look. &ldquo;Do not leave non-PQC
                  defaults in place&rdquo; is the difference between a vendor update and a
                  migration. And moving to <B>CNSA 1.0</B> is explicitly allowed as a stopgap.
                </>,
              ]}
            />
          </Section>

          <Figure
            n={8}
            label="The six moves"
            caption="The NSA's immediate actions, in its own order, with the flag each one carries."
            source={<>NSA, &ldquo;Immediate Actions to Push Toward Post-Quantum&rdquo;, Dec 1, 2026.</>}
            band={false}
          >
            <Playbook />
          </Figure>

          {/* ── 5 ────────────────────────────────────────────────── */}
          <Section
            n={5}
            refCallback={(el) => {
              secRefs.current[4] = el;
            }}
            title="2027 is the real start line, not 2035"
          >
            <Prose>
              <p>
                2035 is the number everyone quotes, and it is the wrong one to plan against. Put
                every published deadline on one axis and the first hard gate is{" "}
                <B>Jan 1, 2027</B>: from that date, new national security system purchases must
                support CNSA 2.0. That is thirteen months from this report.
              </p>
              <p>
                NIST also got quietly stricter between its 2024 draft and the final IR 8547 in
                October 2026 — 128-bit and up picked up a <B>deprecated after 2030</B> step it did
                not have before. The optimistic chart is the other one: most browser traffic has
                already moved, which is the proof that the boring work finishes.
              </p>
            </Prose>
          </Section>

          <Figure
            n={9}
            label="Every deadline on one axis"
            caption="US national security systems, federal high-value systems, NIST, the UK and three companies' own targets."
            source="NSA CNSA 2.0 FAQ; EO 14412; NIST IR 8547; UK NCSC. Encryption Consulting; The Hacker News; postquantum.com."
            scrollAt={760}
            bleed
          >
            <DeadlineStack />
          </Figure>

          <Figure
            n={10}
            label="Stricter on paper, further along in practice"
            caption="What changed in NIST's final plan, and how much traffic has already moved."
            band={false}
          >
            <div className="grid gap-8 lg:grid-cols-2">
              <NistStricter />
              <CloudflarePq />
            </div>
            <p className="mt-6 text-[12.5px] leading-[1.5] text-[rgb(var(--am-dim))]">
              NIST IR 8547, via postquantum.com and the Cloud Security Alliance. Cloudflare, as
              reported; definitions vary slightly between the three figures.
            </p>
          </Figure>

          <Figure
            n={11}
            label="What quantum-safe actually means"
            caption="Only public-key cryptography changes. Symmetric encryption and hashing mostly stay put."
            source="NSA advisory appendix, from CNSS Policy 15."
          >
            <Table
              minWidth={680}
              head={["Job", "Today (CNSA 1.0)", "Post-quantum (CNSA 2.0)"]}
              rows={[
                [
                  "Key exchange",
                  "ECDH P-384, RSA or DH 3072-bit",
                  pqc("ML-KEM-1024"),
                ],
                [
                  "Digital signatures",
                  "ECDSA P-384, RSA 3072-bit",
                  pqc("ML-DSA-87"),
                ],
                [
                  "Firmware & software signing",
                  "Same as signatures",
                  <>
                    {pqc("LMS or XMSS")} (LMS
                    SHA-256/192 recommended), or ML-DSA-87
                  </>,
                ],
                ["Encryption", "AES-256", "AES-256, unchanged"],
                ["Hashing", "SHA-384", "SHA-384 or SHA-512"],
              ]}
            />
          </Figure>

          {/* ── 6 ────────────────────────────────────────────────── */}
          <Section
            n={6}
            refCallback={(el) => {
              secRefs.current[5] = el;
            }}
            title="Why this is a product problem, not a security ticket"
          >
            <Prose>
              <p>
                The NSA singles out firmware signatures and hardware roots of trust. Their
                algorithms are hard to change over a device&rsquo;s life, so a device bought
                without post-quantum support may need to be <B>physically replaced</B>.
              </p>
              <p>
                Run that against an 18-to-36-month acquisition cycle and the trap is obvious: a
                system ordered this month arrives somewhere between mid-2028 and the end of 2029,
                which is right before the window in which national security system signing has to
                be post-quantum only. The decision that creates the problem is a{" "}
                <B>purchasing decision made today</B>, by someone who is probably not in the
                security team.
              </p>
            </Prose>
          </Section>

          <Figure
            n={12}
            label="The procurement trap"
            caption="A system ordered today arrives right before the signing deadline."
            source={
              <>
                NSA press release (firmware, roots of trust); postquantum.com (acquisition cycles).
                Dec 2026 + 18 to 36 months.
              </>
            }
          >
            <ProcurementTrap />
          </Figure>

          <Figure
            n={13}
            label="Who owns what, starting this week"
            caption="The six moves, mapped to the person who can actually answer for each one."
            source={
              <>
                Steps from the NSA advisory. Owners and questions are my suggestions, not the
                NSA&rsquo;s.
              </>
            }
          >
            <Table
              minWidth={720}
              head={["NSA step", "Likely owner", "Question to ask this week"]}
              rows={[
                ["1 · Inventory", "Eng lead + Security", "Where do we use RSA or elliptic curves, and who owns each place?"],
                ["2 · TLS 1.3", "Platform / DevOps", "Which endpoints can switch on hybrid post-quantum key exchange today?"],
                ["3 · Trust roots", "Security, cloud provider", "When will our certificate authority issue post-quantum certificates?"],
                ["4 · Certs & signing", "Security + Release eng", "Can our update pipeline ship ML-DSA or LMS-signed builds?"],
                ["5 · Vendor updates", "PM + Procurement", "Is post-quantum support on every vendor's roadmap, with a date?"],
                ["6 · Contain", "IT / Security", "What can't be upgraded, and how do we isolate it until it's replaced?"],
              ]}
            />
          </Figure>

          {/* ── 7 ────────────────────────────────────────────────── */}
          <Section
            n={7}
            refCallback={(el) => {
              secRefs.current[6] = el;
            }}
            title="My read: the algorithm you pick matters less than how fast you can change it"
          >
            <Bullets
              items={[
                <>
                  The NSA asks for spare processing, memory and capacity for{" "}
                  <B>future algorithm updates</B>. That is a request for headroom, not for a
                  particular cipher — and headroom is a roadmap line item.
                </>,
                <>
                  None of the six moves needs a breakthrough. Inventory, TLS 1.3, certificates. The
                  teams that start now are not the ones replacing hardware in 2030.
                </>,
              ]}
            />
          </Section>

          <Figure
            n={14}
            label="Three things I'd take from this"
            caption="What changes for a product team, in order of how soon it bites."
            band={false}
          >
            <MyRead />
          </Figure>

          <FigureAside>
            <div className="mt-2">
              <VendorQuestions />
            </div>
          </FigureAside>

          <Measure className="mt-16">
            <Rail>
              <SideNote>
                Worth keeping in mind on the way out: the NSA says{" "}
                <span className="font-semibold not-italic text-[rgb(var(--am-blue-lit))]">
                  discoveries, plural
                </span>
                , and one set of lattice papers is all anyone has published. Everything above
                treats those papers as the trigger because they are the only candidate on the
                record. That is an assumption, and it is the one I would most like to be wrong
                about.
              </SideNote>
            </Rail>
          </Measure>
        </div>

        {/* ── sources and read next ──────────────────────────────── */}
        <Measure className="pb-24 pt-24 lg:pt-32">
          <div className="border-t border-[rgb(var(--am-hair)_/_0.1)] pt-14">
            <Rail
              aside={
                <div>
                  <span className="am-kicker">Sources</span>
                  <p className="mt-5 max-w-[34ch] text-[14px] leading-[1.55] text-[rgb(var(--am-dim))]">
                    Every number here comes from a government advisory, a company&rsquo;s own
                    reporting, or the press. Where a thing is my inference rather than theirs, the
                    page says so.
                  </p>
                </div>
              }
            >
              <ul className="grid gap-x-10 gap-y-3 sm:grid-cols-2">
                {SOURCES.map(([label, href]) => (
                  <li key={href} className="text-[14px] leading-[1.5]">
                    <Src href={href}>{label}</Src>
                  </li>
                ))}
              </ul>

              <p className="mt-8 text-[13.5px] leading-[1.55] text-[rgb(var(--am-dim))]">
                Dated items cited above: NSA, &ldquo;NSA Advises Immediate Transition to
                Post-Quantum Cryptography&rdquo;, Dec 2, 2026 · NSA, &ldquo;Immediate Actions to
                Push Toward Post-Quantum&rdquo;, Dec 1, 2026 · The Hacker News, Dec 1 and 3, 2026 ·
                The Register, Dec 2, 2026 · NIST IR 8547 (final), Oct 27, 2026 · NSA CNSA 2.0 FAQ ·
                Cloudflare blog, 2026 · Encryption Consulting · postquantum.com · AI Weekly,
                SteamDB and The Intelligent for the paper statistics.
              </p>

              <div className="mt-16">
                <span className="am-kicker">Read next</span>
                <div className="mt-6 grid gap-4 sm:grid-cols-3">
                  {related.map((p) => (
                    <Link
                      key={p.slug}
                      href={`/blog/${p.slug}`}
                      className="am-panel am-lift flex flex-col px-5 py-5"
                    >
                      <span className="am-kicker text-[rgb(var(--am-blue-lit))]">{p.category}</span>
                      <span className="mt-4 text-[15.5px] font-medium leading-snug tracking-[-0.01em] text-[rgb(var(--am-title))]">
                        {p.title}
                      </span>
                      <span className="am-kicker mt-auto pt-6">{p.readTime}</span>
                    </Link>
                  ))}
                </div>
              </div>
            </Rail>
          </div>
        </Measure>
      </main>

      <SiteFooter width={1340} />

      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        aria-label="Back to top"
        className={`am-lift fixed bottom-6 right-6 z-40 flex h-11 w-11 items-center justify-center rounded-full bg-[rgb(var(--am-blue))] text-white transition-opacity duration-200 ${
          showTop ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <ArrowUp className="h-4 w-4" />
      </button>
    </div>
  );
}
