/**
 * The LinkedIn banner for "How to rank in Google AI Mode".
 *
 * One image, 1200x627 — the landscape slot LinkedIn gives a post
 * attachment. Not a carousel, and nothing here is imported by the site.
 *
 *   node banners/ai-mode.mjs   →  banners/linkedin/ai-mode-banner.png
 *
 * Unlike the monetization banners, which copy the white reference post
 * they were briefed against, this one takes the ARTICLE's own identity:
 * near-black ground, one electric blue, the report's real numbers. That
 * is a deliberate bet on the feed — LinkedIn is a wall of white cards,
 * so a dark banner is the thing that stops a thumb, and a reader who
 * clicks through lands on a page that looks like what they tapped.
 *
 * The banner argues rather than announces. A title card tells you what
 * the post is; this leads with the chart that makes the report's least
 * intuitive claim — that 88% of what AI Mode cites is not in the top 10
 * — because that is the fact worth stopping for.
 *
 * Rendered with sharp, which rasterises SVG through libvips. No browser,
 * so the output is byte-stable: run it twice, get the same PNG. The cost
 * is that SVG has no text layout, so every line break here is authored
 * and every box width is estimated from the glyph metrics in `tw()`.
 *
 * Every number is from the article, which sources each one.
 */

import { mkdir, writeFile } from "node:fs/promises";
import sharp from "sharp";

const OUT = new URL("./", import.meta.url).pathname;

const W = 1200;
const H = 627;

/* ── tokens, from the article's own palette ────────────────────────── */

/* A touch deeper than the page's #1B1F23. The page is read on its own;
   this is read beside white cards, and the extra contrast is what buys
   the stop. */
const GROUND = "#14171A";
const PANEL = "#1E242B";
const HAIR = "#FFFFFF";

const TITLE = "#F6F8FA";
const BODY = "#9AA3AC";
const DIM = "#6E7780";

const BLUE = "#2563EB";
const BLUE_LIT = "#608FF6";
const BLUE_PALE = "#9CB7F6";
/* The chart's three steps. `MID` is deliberately muted so `BLUE_HERO`,
   on the shortest bar, is the brightest thing in the panel. */
const MID = "#4A6FD0";
const BLUE_HERO = "#2F7BFF";

const SANS = "Helvetica Neue, Helvetica, Arial, sans-serif";

/* ── helpers ───────────────────────────────────────────────────────── */

const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/**
 * Estimated advance width. SVG gives no text metrics and the headline
 * needs a highlight box that actually fits its line, so these are the
 * measured average ratios for Helvetica Neue at the weights used here.
 */
const tw = (text, size, weight = 400) =>
  String(text).length * size * (weight >= 600 ? 0.545 : 0.5);

const rect = (x, y, w, h, r, fill, opts = {}) => {
  const { stroke = null, sw = 1, opacity = null } = opts;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"${
    opacity === null ? "" : ` fill-opacity="${opacity}"`
  }${stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : ""}/>`;
};

const text = (
  s,
  x,
  y,
  { size = 16, weight = 400, fill = BODY, anchor = "start", ls = 0, opacity = 1 } = {}
) =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="${SANS}" font-size="${size}" font-weight="${weight}" fill="${fill}" fill-opacity="${opacity}"${
    ls ? ` letter-spacing="${ls}"` : ""
  }>${esc(s)}</text>`;

/* ── the chart ─────────────────────────────────────────────────────── */

/**
 * The report's first figure, redrawn at banner scale: the share of AI
 * citations that also rank in the top 10, falling 76 → 38 → 12.
 *
 * The article gives the 12% bar its deepest navy, which is right on a
 * white page and invisible on this one. It is also the wrong emphasis
 * here: the banner exists to make that one number land, so the SMALLEST
 * bar takes the brightest blue and the other two step back. Height
 * carries the fall; colour carries the point.
 */
const BARS = [
  { v: 76, label: "AI Overviews", sub: "Jul 2025", fill: BLUE_PALE, ink: "#C7D6F3" },
  { v: 38, label: "AI Overviews", sub: "Mar 2026", fill: MID, ink: "#C7D6F3" },
  { v: 12, label: "AI Mode", sub: "Feb 2026", fill: BLUE_HERO, ink: "#FFFFFF" },
];

function chart(x, y, w, h) {
  const out = [];

  // Panel, with a hairline drawn on the half-pixel so it stays crisp.
  out.push(rect(x, y, w, h, 18, PANEL));
  out.push(
    `<rect x="${x + 0.5}" y="${y + 0.5}" width="${w - 1}" height="${
      h - 1
    }" rx="18" fill="none" stroke="${HAIR}" stroke-opacity="0.07" stroke-width="1"/>`
  );

  out.push(
    text("SHARE OF AI CITATIONS THAT ALSO RANK TOP 10", x + 26, y + 36, {
      size: 11.5,
      weight: 600,
      fill: DIM,
      ls: 1.1,
    })
  );

  // Plot box.
  const px = x + 26;
  const pw = w - 52;
  const baseline = y + h - 62;
  const top = y + 66;
  const span = baseline - top;
  const ceiling = 88;

  // Baseline rule.
  out.push(
    `<line x1="${px}" y1="${baseline}" x2="${px + pw}" y2="${baseline}" stroke="${HAIR}" stroke-opacity="0.1" stroke-width="1"/>`
  );

  const slot = pw / BARS.length;
  const barW = 76;

  BARS.forEach((b, i) => {
    const cx = px + slot * i + slot / 2;
    const bh = Math.round((b.v / ceiling) * span);
    const bx = Math.round(cx - barW / 2);
    const by = baseline - bh;

    out.push(`<path d="M ${bx} ${baseline} L ${bx} ${by + 5} Q ${bx} ${by} ${bx + 5} ${by} L ${
      bx + barW - 5
    } ${by} Q ${bx + barW} ${by} ${bx + barW} ${by + 5} L ${bx + barW} ${baseline} Z" fill="${b.fill}"/>`);

    out.push(
      text(`${b.v}%`, cx, by - 14, { size: 25, weight: 700, fill: b.ink, anchor: "middle" })
    );
    out.push(
      text(b.label, cx, baseline + 24, { size: 12.5, fill: BODY, anchor: "middle" })
    );
    out.push(text(b.sub, cx, baseline + 41, { size: 11.5, fill: DIM, anchor: "middle" }));
  });

  return out.join("");
}

/* ── the stat strip ────────────────────────────────────────────────── */

const STATS = [
  ["1B+", "monthly AI Mode users"],
  ["3x", "longer than a classic query"],
  ["~93%", "of sessions end with no click"],
  ["56%", "of cited domains change weekly"],
];

function stats(x, y, w) {
  const out = [];
  const slot = w / STATS.length;

  STATS.forEach(([value, label], i) => {
    const sx = x + slot * i;

    // A hairline between each, not around them: the strip is one object.
    if (i > 0) {
      out.push(
        `<line x1="${sx - 22}" y1="${y - 6}" x2="${sx - 22}" y2="${
          y + 46
        }" stroke="${HAIR}" stroke-opacity="0.1" stroke-width="1"/>`
      );
    }

    out.push(text(value, sx, y + 22, { size: 31, weight: 700, fill: BLUE_LIT }));
    out.push(text(label, sx, y + 44, { size: 13, fill: BODY }));
  });

  return out.join("");
}

/* ── the banner ────────────────────────────────────────────────────── */

function banner() {
  const PAD = 56;
  const out = [];

  out.push(`<rect width="${W}" height="${H}" fill="${GROUND}"/>`);

  // A faint grid, and a blue bloom behind the headline. Both are nearly
  // invisible on their own; together they stop the ground reading as a
  // flat black rectangle in a feed full of them.
  out.push(`
    <defs>
      <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
        <path d="M 40 0 L 0 0 0 40" fill="none" stroke="${HAIR}" stroke-opacity="0.028" stroke-width="1"/>
      </pattern>
      <radialGradient id="bloom" cx="0.26" cy="0.3" r="0.62">
        <stop offset="0%" stop-color="${BLUE}" stop-opacity="0.2"/>
        <stop offset="100%" stop-color="${BLUE}" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="${W}" height="${H}" fill="url(#grid)"/>
    <rect width="${W}" height="${H}" fill="url(#bloom)"/>
  `);

  /* ── left: the headline ──────────────────────────────────────────── */

  out.push(
    text("DECEMBER 2026  ·  FIELD GUIDE", PAD, 76, {
      size: 12,
      weight: 600,
      fill: BLUE_LIT,
      ls: 2,
    })
  );

  const T = 51;
  out.push(text("How to rank in", PAD, 142, { size: T, weight: 700, fill: TITLE }));

  // The report's own cover treatment: the subject set in white on a solid
  // block of the one accent.
  const hl = "Google AI Mode";
  const hlW = tw(hl, T, 700) + 30;
  out.push(rect(PAD - 2, 162, hlW, 62, 6, BLUE));
  out.push(text(hl, PAD + 13, 208, { size: T, weight: 700, fill: "#FFFFFF" }));

  out.push(
    text("Real data, real company results, and zero llms.txt files.", PAD, 262, {
      size: 18,
      fill: BODY,
    })
  );

  /* ── left: the claim the chart proves ────────────────────────────── */

  out.push(
    `<line x1="${PAD}" y1="300" x2="${PAD + 3}" y2="300" stroke="${BLUE_LIT}" stroke-width="3"/>`
  );
  out.push(
    `<rect x="${PAD}" y="300" width="3" height="58" rx="1.5" fill="${BLUE_LIT}"/>`
  );
  out.push(
    text("Only 12% of what AI Mode cites", PAD + 20, 324, {
      size: 19.5,
      weight: 600,
      fill: TITLE,
    })
  );
  out.push(
    text("also ranks in the top 10.", PAD + 20, 350, {
      size: 19.5,
      weight: 600,
      fill: TITLE,
    })
  );

  /* ── right: the chart ────────────────────────────────────────────── */

  out.push(chart(700, 56, W - 700 - PAD, 302));

  /* ── the stat strip ──────────────────────────────────────────────── */

  out.push(
    `<line x1="${PAD}" y1="412" x2="${W - PAD}" y2="412" stroke="${HAIR}" stroke-opacity="0.1" stroke-width="1"/>`
  );
  out.push(stats(PAD, 450, W - PAD * 2));

  /* ── footer ──────────────────────────────────────────────────────── */

  out.push(
    `<line x1="${PAD}" y1="545" x2="${W - PAD}" y2="545" stroke="${HAIR}" stroke-opacity="0.08" stroke-width="1"/>`
  );
  out.push(
    text("Kartik Bhalerao  ·  kartikbhalerao.com", PAD, 582, { size: 14, fill: DIM })
  );
  out.push(
    text("Moz · Ahrefs · Semrush · SE Ranking · Seer · SISTRIX", W - PAD, 582, {
      size: 13,
      fill: DIM,
      anchor: "end",
    })
  );

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${out.join(
    ""
  )}</svg>`;
}

/* ── render ────────────────────────────────────────────────────────── */

await mkdir(`${OUT}linkedin`, { recursive: true });

const svg = banner();
await writeFile(`${OUT}linkedin/ai-mode-banner.svg`, svg);
await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(
  `${OUT}linkedin/ai-mode-banner.png`
);

console.log(`wrote linkedin/ai-mode-banner.png  ${W}x${H}`);
