"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUp, Check, Download, Link2, Linkedin } from "lucide-react";
import { FaXTwitter } from "react-icons/fa6";

import { Nav } from "@/components/home/Nav";
import { SiteFooter } from "@/components/home/SiteFooter";
import { blogPosts, type BlogPost } from "@/data/blogPosts";
import {
  B,
  Bullets,
  Caution,
  FigureBlock,
  Heading,
  Measure,
  Panel,
  Prose,
  Rail,
  SideNote,
  Src,
  Table,
} from "@/components/aimode/Chrome";
import {
  AiModeReach,
  BrandCorrelation,
  CaseGrid,
  CitationChurn,
  CitationOverlap,
  FanOut,
  FanOutRules,
  GoogleShare,
  HeroPlate,
  MostCited,
  Myths,
  OrganicCtr,
  PatternMatrix,
  StatRow,
  ThirtyDayPlan,
  VisitsPer100,
} from "@/components/aimode/Figures";

/**
 * "How to rank in Google AI Mode".
 *
 * The post is a five-page research report — eight findings, sixteen
 * charts, seven company case studies and a sources list — and the
 * markdown template this site uses for essays has nowhere to put any of
 * that. So it ships as its own page, the way the Notion teardown and
 * the monetization teardown do.
 *
 * It is laid out the way Rebellions lay out their engineering write-ups,
 * which is the reference the post was asked for: a narrow left rail
 * carrying the byline and then the contents, the argument set in a
 * column offset to the right of it, and every chart breaking out of
 * that column into a wider band of its own.
 *
 * Four decisions do the work.
 *
 * The two measures are the look. Prose sits at 1340px split 5:8; every
 * figure centres itself in 1120px instead, which puts it LEFT of the
 * text it explains and lets it run wider at the same time. Nothing else
 * is needed to make the page read as a document rather than a feed.
 *
 * One accent, used once per chart. The report's electric blue carries
 * whichever number the chart exists to make, a pale blue carries what
 * that number is being compared against, and everything else is grey.
 * With sixteen charts on one page, a bar that is blue because it was
 * next in the list would cost the page its whole signal.
 *
 * The rail's contents replace a floating table of contents. The
 * reference leaves that column empty, which works over six screens and
 * not over thirty; putting the contents there uses the layout the
 * reference already has rather than adding a widget on top of it.
 *
 * The page follows the reader's theme rather than pinning itself dark
 * the way the monetization teardown pins its colour blocks. The
 * reference is dark and that is still this page's home key, but a
 * research report gets read at a desk in daylight and printed, so both
 * keys are real: `.am` declares every token twice and nothing in these
 * components picks a colour for itself.
 *
 * Every number, quote, caveat and joke is the report's, unchanged.
 */

/** The eight findings, in the report's order. The rail, the progress
 *  bar and the headings all read this one list. */
const SECTIONS = [
  { id: "rank-1", short: "Rank #1 is not the goal" },
  { id: "fan-out", short: "Answer the whole question" },
  { id: "mentions", short: "Get talked about off-site" },
  { id: "google-profiles", short: "Fill in Google's own profiles" },
  { id: "revenue", short: "Judge it by revenue" },
  { id: "receipts", short: "Copy what worked" },
  { id: "trade-offs", short: "Price every move" },
  { id: "trends", short: "Report trends, not screenshots" },
] as const;

const SOURCES: [string, string][] = [
  ["Google — AI Mode and query fan-out", "https://blog.google/products/search/google-search-ai-mode-update/"],
  ["Google Search Central — scaled content abuse", "https://developers.google.com/search/docs/essentials/spam-policies"],
  ["Moz — AI Mode citations vs the top 10", "https://moz.com/blog/ai-mode-citations-study"],
  ["Ahrefs — AI Overviews and top-10 overlap", "https://ahrefs.com/blog/ai-overviews-seo-study/"],
  ["Ahrefs — what correlates with AI Overview visibility", "https://ahrefs.com/blog/ai-overview-brand-mentions/"],
  ["Ahrefs Brand Radar — most-cited domains", "https://ahrefs.com/brand-radar"],
  ["Semrush — AI Mode and zero-click behaviour", "https://www.semrush.com/blog/ai-mode-study/"],
  ["SE Ranking — 1.3M AI Mode citations", "https://seranking.com/blog/ai-mode-research/"],
  ["SISTRIX — weekly citation churn", "https://www.sistrix.com/blog/ai-mode-citation-churn/"],
  ["Seer Interactive — CTR when cited", "https://www.seerinteractive.com/insights/ai-overviews-ctr"],
  ["Similarweb — AI Mode traffic", "https://www.similarweb.com/blog/insights/ai-news/google-ai-mode/"],
  ["SparkToro — how much search actually moved", "https://sparktoro.com/blog/"],
];

/* ── section shell ──────────────────────────────────────────────────── */

function Section({
  n,
  id,
  title,
  refCallback,
  children,
}: {
  n: number;
  id: string;
  title: React.ReactNode;
  refCallback: (node: HTMLElement | null) => void;
  children: React.ReactNode;
}) {
  return (
    <section ref={refCallback} id={id} className="scroll-mt-24 pt-16 lg:pt-24">
      <Measure>
        <Rail>
          <Heading n={n}>{title}</Heading>
          <div className="mt-7 space-y-6">{children}</div>
        </Rail>
      </Measure>
    </section>
  );
}

/** Text that belongs to a figure but is not the figure: the two rule
 *  columns, the caution box. Sits in the figure's band, not the
 *  argument column. */
function FigureAside({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-[var(--am-fig)] px-5 sm:px-8">{children}</div>
  );
}

/* ── the rail ───────────────────────────────────────────────────────── */

/**
 * The contents, set once in the rail beside the introduction.
 *
 * It does not follow the reader down the page, and that is deliberate.
 * Every figure breaks out of the argument column and across the rail, so
 * anything pinned there gets a chart through it within one screen —
 * which is exactly why the reference leaves that column empty. The rail
 * is free here, before the first figure, and nowhere after it.
 */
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

/**
 * What replaces a pinned rail: a slim bar naming the finding you are
 * reading, with the eight as dots beside it. It is the one piece of
 * chrome this page has that the reference does not, and it earns the
 * space by being the only way to move around thirty screens of charts.
 */
function SectionBar({ active, shown }: { active: number; shown: boolean }) {
  return (
    <div
      className={`fixed inset-x-0 top-0 z-40 px-4 pt-3 transition-all duration-300 ${
        shown ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-full opacity-0"
      }`}
    >
      <div className="am-panel mx-auto flex max-w-[640px] items-center gap-3 py-2 pl-4 pr-2 backdrop-blur">
        <span className="shrink-0 text-[12px] font-semibold tabular-nums text-[rgb(var(--am-blue-lit))]">
          {active + 1}/8
        </span>
        <span className="truncate text-[13.5px] tracking-[-0.01em] text-[rgb(var(--am-title))]">
          {SECTIONS[active]?.short}
        </span>

        <nav aria-label="Findings" className="ml-auto flex shrink-0 items-center gap-1">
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

/** The reference's share row: the two places this gets shared, plus a
 *  copy-link button that confirms itself rather than firing a toast.
 *
 *  The URL is the canonical one rather than `window.location`, which
 *  would differ between the server and the client (and would share a
 *  localhost link from a dev build). */
function ShareRow({ title, url }: { title: string; url: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* Clipboard refused (no permission, or an insecure origin): the
         URL is in the address bar either way, so this stays silent. */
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

export function AiModeRankingDetail({ post }: { post: BlogPost }) {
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

  // One rAF-coalesced reader for the progress bar, the rail and the
  // back-to-top button. A setState per scroll event would re-render
  // sixteen charts dozens of times a second.
  useEffect(() => {
    let frame = 0;

    const read = () => {
      frame = 0;

      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? Math.min(100, Math.round((window.scrollY / max) * 100)) : 0;
      setProgress((prev) => (prev === pct ? prev : pct));
      setShowTop(window.scrollY > 900);

      // The live section is the last one whose top has passed a line a
      // third of the way down the viewport.
      const line = window.innerHeight / 3;
      let next = 0;
      secRefs.current.forEach((node, i) => {
        if (node && node.getBoundingClientRect().top <= line) next = i;
      });
      setActive((prev) => (prev === next ? prev : next));

      // The contents show only while the findings themselves are on
      // screen: not over the masthead, and not over the sources.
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
    <div className="am min-h-screen w-full overflow-x-clip">
      {/* The one piece of chrome the reference does not have. Eight
          sections of charts is a long scroll, and a 2px rule is the
          quietest way to say how much of it is left. */}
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
        <Measure className="pt-12">
          <div className="border-t border-[rgb(var(--am-hair)_/_0.1)] pt-12 lg:pt-16">
            <Rail
              aside={
                <div>
                  <Link
                    href="/blog"
                    className="group mb-8 inline-flex items-center gap-1.5 text-[13.5px] text-[rgb(var(--am-dim))] transition-colors hover:text-[rgb(var(--am-title))]"
                  >
                    <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" />
                    All writing
                  </Link>

                  <Image
                    src="/kartik.webp"
                    alt=""
                    width={72}
                    height={72}
                    className="h-[72px] w-[72px] rounded-full object-cover"
                  />

                  <p className="mt-5 text-[16px] font-medium text-[rgb(var(--am-title))]">
                    Kartik Bhalerao
                  </p>
                  <p className="text-[16px] text-[rgb(var(--am-dim))]">Report</p>

                  <p className="mt-6 text-[14px] text-[rgb(var(--am-dim))]">
                    {published} · {post.readTime}
                  </p>

                  <div className="mt-3 -ml-2">
                    <ShareRow title={post.title} url={canonical} />
                  </div>
                </div>
              }
            >
              {/* `box-decoration-clone` so the highlight keeps its padding
                  on both halves when the title wraps, and extra leading so
                  two highlighted lines do not touch. */}
              <h1 className="am-display max-w-[20ch] text-[clamp(2.25rem,5vw,3.4rem)] leading-[1.28]">
                How to rank in{" "}
                <span className="box-decoration-clone bg-[rgb(var(--am-blue))] px-2.5 py-0.5 text-white">
                  Google AI Mode
                </span>
              </h1>

              <p className="mt-7 max-w-[62ch] text-[19px] leading-[1.5] tracking-[-0.015em] text-[rgb(var(--am-body))]">
                The December 2026 field guide. Real data, real company results, a few jokes, and
                zero llms.txt files.
              </p>

              <a
                href="/downloads/how-to-rank-in-google-ai-mode.pdf"
                className="am-lift mt-9 inline-flex items-center gap-2.5 rounded-full bg-[rgb(var(--am-blue))] px-6 py-3 text-[14.5px] font-medium text-white hover:bg-[rgb(var(--am-blue-lit))]"
              >
                <Download className="h-4 w-4" />
                Download the report (PDF)
              </a>
            </Rail>
          </div>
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
                Google AI Mode passed <B>a billion monthly users</B> a year after launch, and it
                answers most of those sessions without sending anyone anywhere. The advice that
                worked on ten blue links does not transfer, and most of what is being sold as
                &ldquo;AI SEO&rdquo; is being sold on guesses.
              </p>
              <p>
                This is what the data actually says, pulled from Google&rsquo;s own documentation
                and from studies by Moz, Ahrefs, Semrush, SE Ranking, Seer and SISTRIX covering
                tens of millions of queries. Eight findings, seven companies with receipts, and the
                four myths Google has killed itself.
              </p>
            </Prose>
          </Rail>
        </Measure>

        {/* The eight findings. Wrapped so the contents rail can tell
            whether any of them is on screen. */}
        <div ref={articleRef}>
        {/* ── 1 ──────────────────────────────────────────────────── */}
        <Section
          n={1}
          id={SECTIONS[0].id}
          refCallback={(el) => {
            secRefs.current[0] = el;
          }}
          title="Stop treating rank #1 as the goal, because AI Mode mostly cites pages outside the top 10"
        >
          <Bullets
            items={[
              <>
                Moz checked ~40,000 queries: only <B>12%</B> of AI Mode citations were the same URL
                as a top-10 organic result. Only about 1 in 5 matched even at the domain level.
              </>,
              <>
                AI Overviews are drifting the same way. Ahrefs saw top-10 overlap fall from{" "}
                <B>76%</B> (July 2025) to <B>38%</B> (March 2026, 863K keywords).
              </>,
              <>
                The reason is &ldquo;query fan-out&rdquo;: Google says AI Mode runs multiple related
                searches across subtopics, then builds one answer from all of them.
              </>,
              <>
                Meanwhile the surface keeps growing. Similarweb counted AI Mode visits going from{" "}
                <B>126M</B> (June 2025) to <B>279M</B> (May 2026).
              </>,
            ]}
          />
          <SideNote>
            Side note: ranking #1 is now a participation trophy. A nice one. Keep it. Just
            don&rsquo;t stop there.
          </SideNote>
        </Section>

        <FigureBlock
          n={1}
          label="Share of AI citations that also rank top 10"
          caption="Exact-URL match with the top 10 for the same query."
          source="Ahrefs (AI Overviews, July 2025 and March 2026) and Moz (AI Mode, February 2026)."
        >
          <CitationOverlap />
        </FigureBlock>

        <FigureBlock
          n={2}
          label="AI Mode keeps growing"
          caption="Two counts of the same surface that do not measure the same thing."
          source="Visits = panel data, users = Google's own count. *US and India only, 2025."
        >
          <AiModeReach />
        </FigureBlock>

        <FigureBlock
          n={3}
          label="Three Google surfaces, three different games"
          caption="What each surface rewards, and how little of it is the same game."
          source={
            <>
              Zero-click: Semrush clickstream (separate studies). Domains and churn: SISTRIX, 2026.
              &ldquo;What wins&rdquo; is my read of the data in this report.
            </>
          }
        >
          <Table
            emphasis={3}
            head={["", "Classic results", "AI Overviews", "AI Mode"]}
            rows={[
              ["Searches with no click out", "~34%", "~43%", "~93%"],
              ["Domains cited per answer", "10 blue links", "~11", "14–16"],
              ["Cited domains replaced weekly", "n/a", "~5%", "~56%"],
              ["What wins", "Rankings", "Rankings + trusted sources", "Brand mentions + full answers"],
            ]}
          />
        </FigureBlock>

        {/* ── 2 ──────────────────────────────────────────────────── */}
        <Section
          n={2}
          id={SECTIONS[1].id}
          refCallback={(el) => {
            secRefs.current[1] = el;
          }}
          title="Answer the whole question, because fan-out searches the follow-ups for you"
        >
          <Bullets
            items={[
              <>
                Google says the average AI Mode search is <B>3x longer</B> than a classic query, and
                follow-up questions in the US grew over <B>40% a month</B>.
              </>,
              <>
                Long questions get split into sub-questions. A page that answers the main question{" "}
                <em>and</em> the obvious next ones can get pulled in more than once.
              </>,
              <>
                Don&rsquo;t make one page per sub-question. Google&rsquo;s own guide calls
                mass-produced fan-out pages &ldquo;scaled content abuse&rdquo;.
              </>,
              <>
                Win with what a model can&rsquo;t invent: first-hand tests, your own numbers, prices,
                screenshots and clear section headings.
              </>,
            ]}
          />
        </Section>

        <FigureBlock
          n={4}
          label="What fan-out looks like"
          caption="One question becoming the five searches Google actually runs."
          source={
            <>
              Google: AI Mode &ldquo;may use a query fan-out technique&rdquo;, issuing multiple
              related searches across subtopics and data sources. The sub-queries above are a
              made-up example.
            </>
          }
          scrollAt={700}
        >
          <FanOut />
        </FigureBlock>

        <FigureAside>
          <FanOutRules />
        </FigureAside>

        <Measure className="mt-14">
          <Rail>
            <SideNote>
              Side note: the model asks the follow-up questions your sales team keeps getting on
              calls. Write those answers down. Publicly.
            </SideNote>
          </Rail>
        </Measure>

        {/* ── 3 ──────────────────────────────────────────────────── */}
        <Section
          n={3}
          id={SECTIONS[2].id}
          refCallback={(el) => {
            secRefs.current[2] = el;
          }}
          title="Get talked about off your site, because brand mentions beat backlinks"
        >
          <Bullets
            items={[
              <>
                Ahrefs studied 75,000 brands: mentions across the web correlate <B>3x more</B> with
                AI Overview visibility than backlinks do (0.664 vs 0.218).
              </>,
              <>
                Brands in the top quarter for web mentions get over <B>10x more</B> AI Overview
                mentions than the next quarter. The bottom half is close to invisible.
              </>,
            ]}
          />
        </Section>

        <FigureBlock
          n={5}
          label="What correlates with brand visibility in AI Overviews"
          caption="Spearman correlation across 75,000 brands."
          source="Ahrefs, May 2025. Correlation, not causation. Blue = off-site brand signals, grey = classic link signals."
        >
          <BrandCorrelation />
        </FigureBlock>

        {/* ── 4 ──────────────────────────────────────────────────── */}
        <Section
          n={4}
          id={SECTIONS[3].id}
          refCallback={(el) => {
            secRefs.current[3] = el;
          }}
          title="Fill in your Google-owned profiles, because AI Mode's favourite source is Google"
        >
          <Bullets
            items={[
              <>
                SE Ranking analysed 1.3M+ AI Mode citations: google.com is the #1 cited domain at{" "}
                <B>17.42%</B>, more than YouTube, Facebook, Reddit, Amazon, Indeed and Zillow
                combined. That&rsquo;s up from <B>5.7%</B> in June 2025.
              </>,
              <>
                Profound&rsquo;s separate data points to Business Profile and Product Knowledge
                Panel cards in local and shopping answers.
              </>,
              <>
                Cheapest win for local or product brands: a complete Google Business Profile, a
                clean Merchant Center feed, and YouTube videos.
              </>,
            ]}
          />
          <SideNote>Side note: Google&rsquo;s favourite source is Google. Honestly, relatable.</SideNote>
        </Section>

        <FigureBlock
          n={6}
          label="Google citing Google"
          caption="google.com's share of AI Mode citations, and the domains ahead of it."
          band={false}
        >
          <div className="grid gap-5 lg:grid-cols-2">
            <Panel
              title="google.com's share of AI Mode citations"
              source="SE Ranking, 1,321,398 citations, 68,313 keywords."
            >
              <GoogleShare />
            </Panel>
            <Panel
              title="Most-cited domains in AI Mode (thousands of citations)"
              source="Ahrefs Brand Radar, 5.5M AI Mode queries (2025). Blue = Google-owned."
            >
              <MostCited />
            </Panel>
          </div>
        </FigureBlock>

        {/* ── 5 ──────────────────────────────────────────────────── */}
        <Section
          n={5}
          id={SECTIONS[4].id}
          refCallback={(el) => {
            secRefs.current[4] = el;
          }}
          title="Judge AI Mode by revenue, not clicks, because it sends few clicks that convert well"
        >
          <Bullets
            items={[
              <>
                Semrush (69M sessions, mid-2025): about <B>93%</B> of AI Mode sessions end with no
                visit to another site, vs about 34% to 43% on regular Google.
              </>,
              <>
                AI Overviews cut the click rate on the #1 result by <B>58%</B> (Ahrefs, 300K
                keywords, Dec 2025).
              </>,
              <>
                Being cited still pays. Seer saw cited brands get <B>35% more</B> organic and{" "}
                <B>91% more</B> paid clicks (2025), and in 2026 a cited result got ~2.3x the CTR of
                an uncited one on the same page.
              </>,
            ]}
          />
        </Section>

        <FigureBlock
          n={7}
          label="Few clicks, but better ones"
          caption="How much traffic each surface sends, and what a citation is worth when it does."
          band={false}
        >
          <div className="grid gap-5 lg:grid-cols-2">
            <Panel
              title="Visits to other websites per 100 searches"
              source="Semrush clickstream, separate studies, US desktop. Rounded."
            >
              <VisitsPer100 />
            </Panel>
            <Panel
              title="Organic CTR: being cited still matters"
              source="Seer Interactive 2026 study (53 brands, 5.47M queries), via Search Engine Land."
            >
              <OrganicCtr />
            </Panel>
          </div>
        </FigureBlock>

        <Measure className="mt-14">
          <Rail>
            <SideNote>
              Side note: 93% zero-click sounds scary. Then you remember the 7% who do click have
              already read the answer and still want you.
            </SideNote>
          </Rail>
        </Measure>

        {/* ── 6 ──────────────────────────────────────────────────── */}
        <Section
          n={6}
          id={SECTIONS[5].id}
          refCallback={(el) => {
            secRefs.current[5] = el;
          }}
          title="Copy what worked, because 7 companies already have receipts"
        >
          <Prose>
            <p>What they did, what moved, and by how much. Grey bar = before, blue bar = after.</p>
          </Prose>
        </Section>

        <FigureBlock
          n={8}
          label="Seven companies, seven sets of receipts"
          caption="What each one changed, and what moved after they changed it."
          band={false}
        >
          <CaseGrid>
            <Caution title="Read this before you screenshot">
              <p>
                Agency results start from small numbers, so multiples look bigger. Only Ahrefs and
                Webflow report their own data. Most results mix AI Overviews, AI Mode and ChatGPT.
                Treat them as direction, not promises.
              </p>
              <p className="text-[rgb(var(--am-amber))]">
                <strong className="font-semibold">Same playbook, different industries.</strong>{" "}
                That&rsquo;s the real signal.
              </p>
            </Caution>
          </CaseGrid>
        </FigureBlock>

        <FigureBlock
          n={9}
          label="Who did what: the pattern behind the results"
          caption="Six moves, six companies, and how much they overlap."
          source="Based on what each case study says they did. A blank means it wasn't reported, not that they didn't do it."
        >
          <PatternMatrix />
        </FigureBlock>

        <Measure className="mt-14">
          <Rail>
            <SideNote>
              Side note: if your dashboard only tracks sessions, AI Mode will look like a ghost
              town. The ghosts are buying, though.
            </SideNote>
          </Rail>
        </Measure>

        {/* ── 7 ──────────────────────────────────────────────────── */}
        <Section
          n={7}
          id={SECTIONS[6].id}
          refCallback={(el) => {
            secRefs.current[6] = el;
          }}
          title="Price every move, because each AI Mode win costs you something"
        >
          <Prose>
            <p>
              Nothing on this list is free. Each row is a trade you are making whether or not you
              have priced it.
            </p>
          </Prose>
        </Section>

        <FigureBlock
          n={10}
          label="What each move costs"
          caption="The trade behind every tactic in this report, and the number that tells you it worked."
        >
          <Table
            head={["Move", "You gain", "You pay", "Measure it with"]}
            minWidth={760}
            rows={[
              [
                "Answer fully on the page",
                "More citations and trust",
                "Fewer clicks, since the answer shows in Google",
                "AI impressions vs signups",
              ],
              [
                <>
                  Block AI features{" "}
                  <span className="font-normal text-[rgb(var(--am-dim))]">(Search Console toggle)</span>
                </>,
                "Content stays on your site",
                "You vanish from a 1B-user surface",
                "Impressions before vs after",
              ],
              [
                "Chase Reddit and YouTube mentions",
                "Borrowed trust, the top correlated signal",
                "Time, little control, brand risk",
                "Mentions, branded search volume",
              ],
              [
                <>
                  Buy ads in AI Mode{" "}
                  <span className="font-normal text-[rgb(var(--am-dim))]">
                    (India + 9 more countries since Oct 2026)
                  </span>
                </>,
                <>A guaranteed &ldquo;Sponsored&rdquo; spot</>,
                "Can't target AI Mode alone or opt out of it separately",
                "Blended Search reports only",
              ],
              [
                "Publish a page per fan-out query",
                "More surface area, briefly",
                "Google calls it scaled content abuse",
                "Manual actions in Search Console",
              ],
            ]}
          />
        </FigureBlock>

        {/* ── 8 ──────────────────────────────────────────────────── */}
        <Section
          n={8}
          id={SECTIONS[7].id}
          refCallback={(el) => {
            secRefs.current[7] = el;
          }}
          title="Report trends, not weekly screenshots, because AI Mode reshuffles its sources every week"
        >
          <Bullets
            items={[
              <>
                SISTRIX re-checked 82,619 prompts for 17 weeks: AI Mode cites 14–16 domains per
                answer and <B>56%</B> change week to week. But 86.5% of prompts kept a stable core
                of 1–5 domains. Aim for the core.
              </>,
              <>
                Search Console&rsquo;s Generative AI report (worldwide since Aug 31, 2026) shows
                impressions only, no queries or clicks. AI Mode clicks sit inside &ldquo;Web&rdquo;.
              </>,
            ]}
          />
        </Section>

        <FigureBlock
          n={11}
          label="Weekly citation churn"
          caption="Share of cited domains that are new each week."
          source="SISTRIX, 1.5M snapshots across 6 countries over 17 weeks, 2026."
        >
          <CitationChurn />
        </FigureBlock>

        <FigureBlock
          n={12}
          label="What to ignore, and what to do first"
          caption="The four myths Google has killed, and the month that replaces them."
          band={false}
        >
          <div className="grid gap-5 lg:grid-cols-2">
            <Myths />
            <ThirtyDayPlan />
          </div>
        </FigureBlock>

        <Measure className="mt-16">
          <Rail>
            <SideNote>
              Plot twist: Google says AI Mode has 1B+ monthly users, while SparkToro saw just 0.34%
              of US searches move into AI Mode (Jan&ndash;Apr 2026).{" "}
              <span className="font-semibold not-italic text-[rgb(var(--am-blue-lit))]">
                Both can be true.
              </span>{" "}
              Welcome to search in 2026.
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
                    Every number in this report comes from one of these. Where two of them disagree,
                    the report says so rather than picking a winner.
                  </p>
                  <a
                    href="/downloads/how-to-rank-in-google-ai-mode.pdf"
                    className="mt-6 inline-flex items-center gap-2 text-[14px] text-[rgb(var(--am-blue-lit))] hover:underline"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download the PDF
                  </a>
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
