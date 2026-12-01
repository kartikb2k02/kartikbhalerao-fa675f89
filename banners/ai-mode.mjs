/**
 * The LinkedIn banner for "How to rank in Google AI Mode".
 *
 * One image, 1080x1350 — the 4:5 portrait slot, which is the most feed
 * height LinkedIn will give a single image. Not a carousel, and nothing
 * here is imported by the site.
 *
 *   node banners/ai-mode.mjs   →  banners/linkedin/ai-mode-banner.png
 *
 * The brief was a reference post — "3 Step User Activation" — and the
 * thing that makes that post work is that it is an EXPLAINER, not a
 * title card. It teaches the mechanism in one picture and then says what
 * to do about it. So this is built to the same skeleton, measured off
 * the reference rather than guessed:
 *
 *   · 4:5 portrait on warm off-white, with a faint graph-paper grid;
 *   · one chunky geometric headline, centred, plain black;
 *   · a hero diagram carrying the whole argument — a thick black spine,
 *     coloured milestone dots, and labels in soft rounded chips;
 *   · elbow connectors dropping from the diagram into the cards, so the
 *     bottom half is visibly an answer to the top half;
 *   · three pastel cards, each with a dark numbered badge, a hand-drawn
 *     line illustration, a bold title and bullets;
 *   · the author, with avatar, bottom right.
 *
 * The hero is the report's own mechanism: one question fans out into
 * several searches, those come back as a single answer citing 14-16
 * domains, and almost nobody clicks. The three cards are the three
 * findings that decide whether you are in that answer — which is why
 * their connectors come off the answer box and not off the headline.
 *
 * Rendered with sharp, which rasterises SVG through libvips. No browser,
 * so the output is byte-stable: run it twice, get the same PNG. The cost
 * is that SVG has no text layout, so `wrap()` below breaks every line
 * from estimated glyph metrics rather than leaving it to a renderer.
 *
 * Every number is from the article, which sources each one.
 */

import { mkdir, writeFile } from "node:fs/promises";
import sharp from "sharp";

const OUT = new URL("./", import.meta.url).pathname;
const ROOT = new URL("../", import.meta.url).pathname;

const W = 1080;
const H = 1350;

/* ── tokens, measured off the reference post ───────────────────────── */

/* Warm off-white rather than pure white. The reference's ground is very
   slightly cream, which is most of why it reads as drawn rather than
   rendered. */
const PAPER = "#FCFCFA";
const GRID = "#E9E9E3";

const INK = "#15151A";
const BODY = "#4A4A55";
const MUTED = "#8A8A96";

/* The reference's three card tints, and the chip greys that label its
   diagram. Pastel and slightly dirty — a clean saturated palette is the
   thing that makes a deck look machine-made. */
const BLUE_CARD = "#BACEF2";
const YELLOW_CARD = "#FCE68A";
const CORAL_CARD = "#F8C9BE";

const CHIP_GREY = "#E6E6E2";
const CHIP_GREEN = "#CDE8D5";

const DOT_BLUE = "#2F6FEA";
const DOT_YELLOW = "#F0B429";
const DOT_RED = "#E5484D";

/* Avenir Next is the closest thing on this machine to the geometric
   bold the reference sets its headline in. */
const SANS = "Avenir Next, Avenir, Helvetica Neue, Helvetica, Arial, sans-serif";

/* ── helpers ───────────────────────────────────────────────────────── */

const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/**
 * Estimated advance width. SVG gives no text metrics, and both the chips
 * and the card bullets need to know how wide a string will be, so these
 * are the measured average ratios for Avenir Next at the weights used.
 */
const tw = (s, size, weight = 400) =>
  String(s).length * size * (weight >= 600 ? 0.56 : 0.515);

/** Greedy wrap against `tw`. Every bullet in the cards goes through it,
 *  so copy can be edited here without re-breaking lines by hand. */
const wrap = (s, size, weight, maxW) => {
  const words = String(s).split(/\s+/);
  const out = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (line && tw(next, size, weight) > maxW) {
      out.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) out.push(line);
  return out;
};

const rect = (x, y, w, h, r, fill, opts = {}) => {
  const { stroke = null, sw = 2 } = opts;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"${
    stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : ""
  }/>`;
};

const text = (
  s,
  x,
  y,
  { size = 16, weight = 400, fill = BODY, anchor = "start", ls = 0, rotate = null } = {}
) => {
  const t = rotate ? ` transform="rotate(${rotate} ${x} ${y})"` : "";
  return `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="${SANS}" font-size="${size}" font-weight="${weight}" fill="${fill}"${
    ls ? ` letter-spacing="${ls}"` : ""
  }${t}>${esc(s)}</text>`;
};

/**
 * The reference labels everything on its diagram with a soft rounded
 * chip rather than bare text. Returns the chip and its label, sized to
 * the string.
 */
const chip = (s, cx, cy, { fill = CHIP_GREY, ink = INK, size = 21, weight = 600, rotate = null } = {}) => {
  const padX = 14;
  const w = tw(s, size, weight) + padX * 2;
  const h = size + 20;
  const x = cx - w / 2;
  const y = cy - h / 2;
  const t = rotate ? ` transform="rotate(${rotate} ${cx} ${cy})"` : "";
  return `<g${t}>${rect(x, y, w, h, 8, fill)}${text(s, cx, cy + size * 0.36, {
    size,
    weight,
    fill: ink,
    anchor: "middle",
  })}</g>`;
};

/** An elbow connector: down, across, down — with rounded corners, the
 *  way the reference draws the lines into its three cards. */
const elbow = (x1, y1, x2, y2, midY, r = 14) => {
  const dir = x2 > x1 ? 1 : -1;
  if (Math.abs(x2 - x1) < 2) {
    return `<path d="M ${x1} ${y1} L ${x1} ${y2}" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`;
  }
  return `<path d="M ${x1} ${y1} L ${x1} ${midY - r} Q ${x1} ${midY} ${x1 + dir * r} ${midY} L ${
    x2 - dir * r
  } ${midY} Q ${x2} ${midY} ${x2} ${midY + r} L ${x2} ${y2}" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`;
};

const dot = (x, y, fill, r = 9) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${PAPER}" stroke-width="3"/>`;

/* ── the hero diagram ──────────────────────────────────────────────── */

/**
 * How an AI Mode answer gets built, left to right: one question fans out
 * into several searches, they come back as a single answer citing 14-16
 * domains, and almost nobody clicks through.
 *
 * Drawn with a thick black spine and soft chips, which is the reference's
 * whole visual language — the alternative, a tidy boxes-and-arrows chart,
 * is exactly what makes a diagram look generated.
 */
function hero() {
  const out = [];

  const SPINE = 455; // the centre line everything hangs off
  const xStart = 104;
  const xFanA = 268;
  const xFanB = 470;
  const xBox = 640;
  const boxW = 190;
  const boxH = 104;
  const xEnd = 968;

  // ── the fan ──
  // Five branches out and five back, so the eye reads one question
  // becoming many searches and then one answer again.
  const spread = [-132, -66, 0, 66, 132];
  spread.forEach((dy) => {
    out.push(
      `<path d="M ${xFanA} ${SPINE} C ${xFanA + 70} ${SPINE}, ${xFanB - 70} ${SPINE + dy}, ${xFanB} ${
        SPINE + dy
      }" fill="none" stroke="${INK}" stroke-opacity="0.32" stroke-width="2.5" stroke-linecap="round"/>`
    );
    out.push(
      `<path d="M ${xFanB} ${SPINE + dy} C ${xFanB + 70} ${SPINE + dy}, ${xBox - 70} ${SPINE}, ${xBox} ${SPINE}" fill="none" stroke="${INK}" stroke-opacity="0.32" stroke-width="2.5" stroke-linecap="round"/>`
    );
    // A node at the turn, standing in for each sub-search Google runs.
    // The grey bar inside is what stops it reading as an empty pill.
    out.push(
      rect(xFanB - 30, SPINE + dy - 9, 60, 18, 9, "#FFFFFF", { stroke: INK, sw: 2 })
    );
    out.push(rect(xFanB - 19, SPINE + dy - 2.5, 38, 5, 2.5, INK, { stroke: null }));
  });

  // ── the spine ──
  out.push(
    `<path d="M ${xStart} ${SPINE} L ${xFanA} ${SPINE}" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>`
  );
  out.push(
    `<path d="M ${xBox + boxW} ${SPINE} L ${xEnd} ${SPINE}" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>`
  );

  // ── the answer ──
  out.push(rect(xBox, SPINE - boxH / 2, boxW, boxH, 16, "#FFFFFF", { stroke: INK, sw: 3 }));
  out.push(
    text("ONE ANSWER", xBox + boxW / 2, SPINE - 26, {
      size: 13,
      weight: 700,
      fill: MUTED,
      anchor: "middle",
      ls: 1.4,
    })
  );
  out.push(
    text("14–16", xBox + boxW / 2, SPINE + 11, {
      size: 36,
      weight: 800,
      fill: INK,
      anchor: "middle",
    })
  );
  out.push(
    text("domains cited", xBox + boxW / 2, SPINE + 34, {
      size: 15,
      fill: BODY,
      anchor: "middle",
    })
  );

  // ── milestones ──
  out.push(dot(xStart, SPINE, DOT_BLUE));
  out.push(dot(xEnd, SPINE, DOT_RED));
  out.push(dot(xFanA, SPINE, DOT_YELLOW, 7));

  // ── labels ──
  out.push(chip("Someone asks", xStart + 54, SPINE - 62));
  out.push(
    text("3x longer than a classic search", xStart - 6, SPINE + 78, { size: 16, fill: MUTED })
  );

  // The rotated chip the reference uses to name the span it brackets.
  out.push(chip("Query fan-out", xFanA + 128, SPINE - 172, { fill: CHIP_GREEN, rotate: -11 }));

  out.push(chip("Almost nobody clicks", xEnd - 52, SPINE - 62));
  out.push(
    text("~93% of sessions end with no click out", xEnd + 8, SPINE + 78, {
      size: 16,
      fill: MUTED,
      anchor: "end",
    })
  );

  // ── the sting ──
  // The report's least intuitive number, set where the eye lands after
  // following the spine: most of what gets cited is not what ranks.
  // Centred on the canvas and clear of the lowest fan branch, which it
  // otherwise runs straight through.
  const stingY = SPINE + 170;
  out.push(rect(W / 2 - 254, stingY, 508, 64, 12, "#FFFFFF", { stroke: CHIP_GREY, sw: 2 }));
  out.push(
    text("Only 12% of those citations also rank in the top 10.", W / 2, stingY + 40, {
      size: 20,
      weight: 600,
      fill: INK,
      anchor: "middle",
    })
  );

  return { svg: out.join(""), boxX: W / 2, boxBottom: stingY + 64 };
}

/* ── the three cards ───────────────────────────────────────────────── */

/**
 * Three small line drawings, one per card. Deliberately plain and a
 * little uneven: the reference's icons are sketched, and a crisp vector
 * icon set is the other half of what makes a graphic look generated.
 */
const ART = {
  page: (x, y) => `
    <g transform="translate(${x} ${y})" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
      <rect x="2" y="4" width="54" height="66" rx="7" fill="#FFFFFF"/>
      <path d="M14 22 H44 M14 34 H44 M14 46 H34"/>
      <path d="M60 37 C76 37 78 21 92 21" stroke-opacity="0.55"/>
      <path d="M60 37 H92" stroke-opacity="0.55"/>
      <path d="M60 37 C76 37 78 53 92 53" stroke-opacity="0.55"/>
      <circle cx="98" cy="21" r="5" fill="${INK}" stroke="none"/>
      <circle cx="98" cy="37" r="5" fill="${INK}" stroke="none"/>
      <circle cx="98" cy="53" r="5" fill="${INK}" stroke="none"/>
    </g>`,
  talk: (x, y) => `
    <g transform="translate(${x} ${y})" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
      <path d="M4 10 H62 A7 7 0 0 1 69 17 V46 A7 7 0 0 1 62 53 H30 L18 65 V53 H11 A7 7 0 0 1 4 46 V17 A7 7 0 0 1 11 10 Z" fill="#FFFFFF"/>
      <path d="M18 27 H54 M18 39 H42"/>
      <path d="M78 24 H98 M78 36 H104 M78 48 H92" stroke-opacity="0.5"/>
    </g>`,
  card: (x, y) => `
    <g transform="translate(${x} ${y})" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
      <rect x="4" y="8" width="92" height="60" rx="8" fill="#FFFFFF"/>
      <circle cx="26" cy="31" r="10"/>
      <path d="M14 56 C16 44 36 44 38 56"/>
      <path d="M52 24 H86 M52 37 H86 M52 50 H72" stroke-opacity="0.55"/>
    </g>`,
};

const CARDS = [
  {
    n: "1",
    fill: BLUE_CARD,
    art: ART.page,
    title: ["Answer the whole", "question"],
    bullets: [
      "Fan-out searches the follow-ups for you",
      "One strong page per topic, not per keyword",
      "Lead each section with the answer",
    ],
  },
  {
    n: "2",
    fill: YELLOW_CARD,
    art: ART.talk,
    title: ["Get talked about", "off your site"],
    bullets: [
      "Mentions correlate 3x more than backlinks",
      "0.664 vs 0.218 across 75,000 brands",
      "Reddit, YouTube, newsletters, podcasts",
    ],
  },
  {
    n: "3",
    fill: CORAL_CARD,
    art: ART.card,
    title: ["Fill in Google's", "own profiles"],
    bullets: [
      "google.com is the #1 cited domain at 17.42%",
      "Business Profile and Merchant Center",
      "Up from 5.7% in June 2025",
    ],
  },
];

function cards(y, h) {
  const out = [];
  const PAD = 56;
  const gap = 22;
  const w = (W - PAD * 2 - gap * 2) / 3;

  CARDS.forEach((c, i) => {
    const x = PAD + (w + gap) * i;
    out.push(rect(x, y, w, h, 18, c.fill));

    // Badge, top-left, the way the reference numbers its cards.
    out.push(`<circle cx="${x + 34}" cy="${y + 34}" r="19" fill="#23232B"/>`);
    out.push(
      text(c.n, x + 34, y + 41, { size: 20, weight: 700, fill: "#FFFFFF", anchor: "middle" })
    );

    out.push(c.art(x + w / 2 - 52, y + 68));

    let ty = y + 196;
    c.title.forEach((line) => {
      out.push(text(line, x + w / 2, ty, { size: 21, weight: 700, fill: INK, anchor: "middle" }));
      ty += 27;
    });

    let by = ty + 24;
    c.bullets.forEach((b) => {
      const lines = wrap(b, 14.5, 400, w - 66);
      lines.forEach((line, li) => {
        if (li === 0) {
          out.push(
            `<circle cx="${x + 28}" cy="${by - 5}" r="2.6" fill="${INK}" fill-opacity="0.65"/>`
          );
        }
        out.push(text(line, x + 40, by, { size: 14.5, fill: "#2E2E38" }));
        by += 19;
      });
      by += 7;
    });
  });

  return out.join("");
}

/* ── the banner ────────────────────────────────────────────────────── */

function banner() {
  const out = [];

  out.push(`<rect width="${W}" height="${H}" fill="${PAPER}"/>`);
  out.push(`
    <defs>
      <pattern id="paper" width="34" height="34" patternUnits="userSpaceOnUse">
        <path d="M 34 0 L 0 0 0 34" fill="none" stroke="${GRID}" stroke-width="1"/>
      </pattern>
    </defs>
    <rect width="${W}" height="${H}" fill="url(#paper)"/>
  `);

  // ── headline ──
  out.push(
    text("How to Rank in Google AI Mode", W / 2, 118, {
      size: 54,
      weight: 800,
      fill: INK,
      anchor: "middle",
    })
  );
  out.push(
    text("What 1.3M citations say about getting cited", W / 2, 160, {
      size: 20,
      fill: MUTED,
      anchor: "middle",
    })
  );

  // ── hero ──
  const h = hero();
  out.push(h.svg);

  // ── connectors into the cards ──
  const cardTop = 796;
  const PAD = 56;
  const gap = 22;
  const cw = (W - PAD * 2 - gap * 2) / 3;
  const midY = 752;
  [0, 1, 2].forEach((i) => {
    const cx = PAD + (cw + gap) * i + cw / 2;
    out.push(elbow(h.boxX, h.boxBottom, cx, cardTop, midY));
  });

  // ── cards ──
  // Tall enough that the third bullet clears the bottom edge: at 382 the
  // longest card was overflowing by a line.
  out.push(cards(cardTop, 440));

  // ── footer ──
  out.push(
    text("By Kartik Bhalerao", W - 56, 1305, { size: 21, weight: 600, fill: INK, anchor: "end" })
  );
  out.push(text("kartikbhalerao.com", 56, 1305, { size: 17, fill: MUTED }));

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${out.join(
    ""
  )}</svg>`;
}

/* ── render ────────────────────────────────────────────────────────── */

await mkdir(`${OUT}linkedin`, { recursive: true });

const svg = banner();
await writeFile(`${OUT}linkedin/ai-mode-banner.svg`, svg);

/* The avatar is composited rather than embedded: libvips will not load an
   external href out of an SVG, and inlining a base64 WebP would bloat the
   source file this script is meant to stay readable as. */
const AV = 46;
const mask = Buffer.from(
  `<svg width="${AV}" height="${AV}"><circle cx="${AV / 2}" cy="${AV / 2}" r="${AV / 2}" fill="#fff"/></svg>`
);
const avatar = await sharp(`${ROOT}public/kartik.webp`)
  .resize(AV, AV, { fit: "cover" })
  .composite([{ input: mask, blend: "dest-in" }])
  .png()
  .toBuffer();

await sharp(Buffer.from(svg))
  .composite([{ input: avatar, left: W - 56 - 190 - AV - 12, top: 1305 - 33 }])
  .png({ compressionLevel: 9 })
  .toFile(`${OUT}linkedin/ai-mode-banner.png`);

console.log(`wrote linkedin/ai-mode-banner.png  ${W}x${H}`);
