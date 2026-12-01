/**
 * Social banners for "5 Monetization Models That Are Secretly Growth Engines".
 *
 * These are external assets. Nothing here is imported by the site, and the
 * output folder is gitignored, so a stray `git add -A` cannot sweep a 1MB PNG
 * into the repo.
 *
 * The format and the look are both copied from the two LinkedIn posts that
 * were given as reference, measured rather than guessed:
 *
 *   · the document is 1:1 square (LinkedIn serves each page at 486x486 in
 *     feed, so 1080x1080 is the sensible upload);
 *   · white ground, one idea per page;
 *   · a bold numbered heading, centred;
 *   · two or three lines of grey body copy, centred;
 *   · a soft tinted rounded panel holding a simplified mock UI or diagram;
 *   · a handwritten annotation underneath, set in Bradley Hand.
 *
 * That look is deliberately NOT the article's Linktree palette. The brief was
 * to match the reference post, and a LinkedIn carousel is read in a feed next
 * to other carousels rather than next to the site.
 *
 * Rendered with sharp, which rasterises SVG through libvips. No browser, so
 * the output is byte-stable: run it twice, get the same PNGs. The cost is that
 * SVG has no text layout, so every line break in this file is deliberate and
 * the widths of the cover's highlight boxes are estimated from the glyph
 * metrics in `tw()` below.
 *
 * Every number on these slides is from the article, which sources each one.
 *
 *   node banners/build.mjs
 */

import { mkdir, writeFile } from "node:fs/promises";
import sharp from "sharp";

const OUT = new URL("./", import.meta.url).pathname;
const S = 1080;

/* ── tokens, read off the reference posts ──────────────────────────── */

const INK = "#15151F";
const BODY = "#55566A";
const MUTED = "#9596A6";
const BORDER = "#E3E5EF";

const LAV = "#F3F1FB";
const BLUE_BG = "#E9F1FE";
const GREY_BG = "#F4F5F8";
const HILITE = "#D9E4FD";

const BLUE = "#3D7BF7";
const GREEN = "#16A070";
const RED = "#E5484D";
const YELLOW = "#F5C451";
const PURPLE = "#7C5CE0";

const SANS = "Helvetica Neue, Helvetica, Arial, sans-serif";
const HAND = "Bradley Hand, Chalkboard SE, Comic Sans MS, cursive";

/* ── helpers ───────────────────────────────────────────────────────── */

const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/**
 * Estimated advance width. SVG gives us no text metrics, and the cover needs
 * a highlight box that actually fits its line, so these two ratios are the
 * measured average for Helvetica Neue at the weights used here.
 */
const tw = (text, size, weight = 400) =>
  text.length * size * (weight >= 600 ? 0.545 : 0.5);

const rect = (x, y, w, h, r, fill, stroke = null, sw = 2) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"${
    stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : ""
  }/>`;

const text = (s, x, y, { size = 30, weight = 400, fill = BODY, anchor = "middle", family = SANS } = {}) =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="${family}" font-size="${size}" font-weight="${weight}" fill="${fill}">${esc(s)}</text>`;

/** Centred block of pre-broken lines. Line breaks are authored, not wrapped. */
const lines = (arr, x, y, { size = 30, weight = 400, fill = BODY, lh = 46, anchor = "middle" } = {}) =>
  arr.map((l, i) => text(l, x, y + i * lh, { size, weight, fill, anchor })).join("");

/** The sketchy pen stroke the reference uses to point at things. */
const arrow = (x1, y1, x2, y2, color = INK) => {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const h = 13;
  return (
    `<path d="M ${x1} ${y1} Q ${(x1 + x2) / 2 + 14} ${(y1 + y2) / 2 - 14} ${x2} ${y2}" fill="none" stroke="${color}" stroke-width="2.4" stroke-linecap="round"/>` +
    `<path d="M ${x2} ${y2} L ${x2 - h * Math.cos(a - 0.45)} ${y2 - h * Math.sin(a - 0.45)} M ${x2} ${y2} L ${x2 - h * Math.cos(a + 0.45)} ${y2 - h * Math.sin(a + 0.45)}" fill="none" stroke="${color}" stroke-width="2.4" stroke-linecap="round"/>`
  );
};

/** A straight pointer. The curved `arrow` above bows sideways, which reads as
 *  a sketch across a gap but as a mistake along a vertical. */
const line = (x1, y1, x2, y2, color = "#B9BBCC") => {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const h = 12;
  return (
    `<path d="M ${x1} ${y1} L ${x2} ${y2}" fill="none" stroke="${color}" stroke-width="2.4" stroke-linecap="round"/>` +
    `<path d="M ${x2} ${y2} L ${x2 - h * Math.cos(a - 0.45)} ${y2 - h * Math.sin(a - 0.45)} M ${x2} ${y2} L ${x2 - h * Math.cos(a + 0.45)} ${y2 - h * Math.sin(a + 0.45)}" fill="none" stroke="${color}" stroke-width="2.4" stroke-linecap="round"/>`
  );
};

/** A face, at the fidelity the reference draws them: a disc and a shoulder. */
const person = (cx, cy, r, fill = BLUE) =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" opacity="0.16"/>` +
  `<circle cx="${cx}" cy="${cy - r * 0.22}" r="${r * 0.3}" fill="${fill}"/>` +
  `<path d="M ${cx - r * 0.52} ${cy + r * 0.62} a ${r * 0.52} ${r * 0.46} 0 0 1 ${r * 1.04} 0 Z" fill="${fill}"/>`;

/** Heading, body and the handwritten note: the shared spine of every page. */
const page = ({ heading, body, panel, note, n }) => `
  ${text(heading, S / 2, 148, { size: 54, weight: 700, fill: INK })}
  ${lines(body, S / 2, 232, { size: 31, lh: 47 })}
  ${panel}
  ${note ? text(note, S / 2, 912, { size: 34, fill: INK, family: HAND }) : ""}
  ${footer(n)}
`;

const footer = (n) =>
  text("kartikbhalerao.com", 72, 1016, { size: 20, fill: MUTED, anchor: "start" }) +
  (n ? text(n, S - 72, 1016, { size: 20, fill: MUTED, anchor: "end" }) : "");

/** The tinted plate every diagram sits on. */
const plate = (fill = LAV, x = 96, y = 330, w = S - 192, h = 500) =>
  rect(x, y, w, h, 38, fill);

const wrap = (inner) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}" viewBox="0 0 ${S} ${S}">` +
  `<rect width="${S}" height="${S}" fill="#FFFFFF"/>${inner}</svg>`;

/* ── 01 · cover ────────────────────────────────────────────────────── */

const COVER_LINES = ["5 Monetization", "Models That Are", "Secretly Growth", "Engines"];

const cover = () => {
  const size = 72;
  const lh = 96;
  const top = 196;

  const boxes = COVER_LINES.map((l, i) => {
    const w = tw(l, size, 700) + 56;
    const y = top + i * lh;
    return (
      rect(S / 2 - w / 2, y - 60, w, 84, 20, HILITE) +
      text(l, S / 2, y, { size, weight: 700, fill: INK })
    );
  }).join("");

  // A rising curve with a coin at its head: the one drawing on the cover,
  // in the line-art register the reference uses.
  const art = `
    <path d="M 410 744 C 486 744 520 704 560 660 C 600 616 634 578 700 566"
          fill="none" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M 404 700 L 404 752 L 700 752" fill="none" stroke="${INK}"
          stroke-width="3.4" stroke-linecap="round"/>
    <circle cx="706" cy="560" r="34" fill="${YELLOW}"/>
    <text x="706" y="573" text-anchor="middle" font-family="${SANS}" font-size="32" font-weight="700" fill="${INK}">$</text>
    ${[0, 1, 2].map((i) => `<circle cx="${452 + i * 62}" cy="${724 - i * 38}" r="6.5" fill="${BLUE}"/>`).join("")}
  `;

  return wrap(`
    ${boxes}
    ${art}
    ${person(488, 862, 26, PURPLE)}
    ${text("By Kartik Bhalerao", 530, 872, { size: 27, weight: 600, fill: INK, anchor: "start" })}
    ${footer("1 / 8")}
  `);
};

/* ── 02 · the hook ─────────────────────────────────────────────────── */

const HOOK = [
  ["146%", "Intercom's net revenue retention", "after it changed how Fin charges", BLUE],
  ["76%", "of Shopify's revenue is merchant", "services, not subscriptions", GREEN],
  ["$5 : $1", "Toast's payments revenue against", "its software revenue", PURPLE],
];

const hook = () =>
  wrap(`
  ${text("How you charge decides", S / 2, 146, { size: 54, weight: 700, fill: INK })}
  ${text("how fast you grow", S / 2, 212, { size: 54, weight: 700, fill: INK })}
  ${lines(["Same product. Different pricing.", "Wildly different growth."], S / 2, 290, { size: 31, lh: 45 })}
  ${HOOK.map((h, i) => {
    const y = 388 + i * 168;
    return (
      rect(96, y, S - 192, 142, 30, i === 0 ? BLUE_BG : GREY_BG) +
      text(h[0], 160, y + 88, { size: 56, weight: 700, fill: h[3], anchor: "start" }) +
      text(h[1], 404, y + 62, { size: 27, fill: INK, anchor: "start" }) +
      text(h[2], 404, y + 100, { size: 27, fill: BODY, anchor: "start" })
    );
  }).join("")}
  ${text("Here are the 5 models →", S / 2, 940, { size: 34, fill: INK, family: HAND })}
  ${footer("2 / 8")}
`);

/* ── 03 · pay for what you use ─────────────────────────────────────── */

// Heights are capped so the tallest bar clears the caption above it rather
// than growing into it.
const BARS = [
  ["Land", 56],
  ["Adopt", 98],
  ["Spread", 146],
  ["Expand", 198],
  ["Anchor", 250],
];

const model1 = () => {
  const base = 766;
  const bw = 112;
  const gap = 38;
  const x0 = (S - (BARS.length * bw + (BARS.length - 1) * gap)) / 2;

  const bars = BARS.map(([label, h], i) => {
    const x = x0 + i * (bw + gap);
    const last = i === BARS.length - 1;
    return (
      rect(x, base - h, bw, h, 14, last ? BLUE : "#C9D8F6") +
      text(label, x + bw / 2, base + 36, { size: 22, fill: last ? INK : BODY, weight: last ? 600 : 400 })
    );
  }).join("");

  return wrap(
    page({
      n: "3 / 8",
      heading: "1. Pay for what you use",
      body: ["Charge for compute, calls or credits.", "Revenue grows inside the account", "with no upsell call."],
      panel: `${plate(BLUE_BG, 96, 390, S - 192, 450)}${bars}
        ${text("$10M+ a year", x0 + 4 * (bw + gap) + bw / 2, base - 268, { size: 21, weight: 600, fill: BLUE })}
        ${text("Snowflake: 126% net revenue retention", S / 2, 452, { size: 24, weight: 600, fill: INK })}`,
      note: "land small, expand big",
    })
  );
};

/* ── 04 · free for one, paid for the team ──────────────────────────── */

const model2 = () =>
  wrap(
    page({
      n: "4 / 8",
      heading: "2. Free for one, paid for the team",
      body: ["One person signs up free, invites", "a teammate, and the company", "ends up paying."],
      panel: `${plate(LAV, 96, 400, S - 192, 406)}
      ${person(236, 540, 40, PURPLE)}
      ${text("1 free user", 236, 622, { size: 23, fill: BODY })}
      ${arrow(312, 540, 400, 540, MUTED)}
      ${[0, 1, 2].map((i) => person(468 + i * 76, 540, 34, PURPLE)).join("")}
      ${text("they invite the team", 544, 622, { size: 23, fill: BODY })}
      ${arrow(684, 540, 752, 540, MUTED)}
      ${rect(772, 486, 192, 108, 20, "#FFFFFF", BORDER)}
      ${text("Team plan", 868, 528, { size: 23, weight: 700, fill: INK })}
      ${rect(792, 546, 152, 34, 17, PURPLE)}
      ${text("Company pays", 868, 568, { size: 16, weight: 600, fill: "#FFFFFF" })}
      ${text("Figma: 136% net dollar retention, $1.056B revenue", S / 2, 760, { size: 24, weight: 600, fill: INK })}`,
      note: "your users are the sales team",
    })
  );

/* ── 05 · take a cut of the ecosystem ──────────────────────────────── */

// Each satellite carries the arrow that runs from it to the hub's edge, so
// the geometry is written once per node instead of derived twice.
const HUB = { x: 540, y: 600, r: 78 };
const SATS = [
  ["Templates", 540, 448, [540, 478, 540, 514]],
  ["Apps", 806, 600, [752, 600, 626, 600]],
  ["Courses", 540, 752, [540, 722, 540, 686]],
  ["Services", 276, 600, [352, 600, 454, 600]],
];

const model3 = () =>
  wrap(
    page({
      n: "5 / 8",
      heading: "3. Take a cut of the ecosystem",
      body: ["Let others build and sell on top", "of you. Every creator becomes", "a marketer with their own audience."],
      panel: `${plate(GREY_BG, 96, 390, S - 192, 450)}
      ${SATS.map(([, , , a]) => line(a[0], a[1], a[2], a[3])).join("")}
      <circle cx="${HUB.x}" cy="${HUB.y}" r="${HUB.r}" fill="${BLUE}"/>
      ${text("Your", HUB.x, HUB.y - 10, { size: 25, weight: 700, fill: "#FFFFFF" })}
      ${text("platform", HUB.x, HUB.y + 22, { size: 25, weight: 700, fill: "#FFFFFF" })}
      ${SATS.map(([label, x, y]) => {
        const w = tw(label, 22, 600) + 46;
        return rect(x - w / 2, y - 26, w, 52, 26, "#FFFFFF", BORDER) + text(label, x, y + 8, { size: 22, weight: 600, fill: INK });
      }).join("")}
      ${text("you take 10–30%", 946, 440, { size: 26, fill: INK, family: HAND, anchor: "end" })}
      ${text("Apple's App Store: $1.4T in billings and sales", S / 2, 814, { size: 24, weight: 600, fill: INK })}`,
      note: "other people's hustle, your growth",
    })
  );

/* ── 06 · get paid when money moves ────────────────────────────────── */

const FLOW = [
  ["Buyer pays", 232, "#FFFFFF"],
  ["Your platform", 540, GREEN],
  ["Merchant paid", 848, "#FFFFFF"],
];

const model4 = () =>
  wrap(
    page({
      n: "6 / 8",
      heading: "4. Get paid when money moves",
      body: ["If money already flows through", "your product, take a small fee", "on every transaction."],
      panel: `${plate(GREY_BG, 96, 400, S - 192, 406)}
      ${arrow(330, 540, 432, 540, MUTED)}
      ${arrow(646, 540, 748, 540, MUTED)}
      ${FLOW.map(([label, x, fill]) => {
        const dark = fill !== "#FFFFFF";
        return (
          rect(x - 102, 496, 204, 88, 22, fill, dark ? null : BORDER) +
          text(label, x, 548, { size: 23, weight: dark ? 700 : 600, fill: dark ? "#FFFFFF" : INK })
        );
      }).join("")}
      ${arrow(540, 596, 540, 644, GREEN)}
      ${rect(390, 652, 300, 76, 20, "#FFFFFF", GREEN)}
      ${text("you keep a small fee", 540, 698, { size: 23, weight: 600, fill: GREEN })}
      ${text("Shopify 2025: $8.8B merchant solutions vs $2.75B subscriptions", S / 2, 782, { size: 21, weight: 600, fill: INK })}`,
      note: "you grow when they grow",
    })
  );

/* ── 07 · charge for the result ────────────────────────────────────── */

const model5 = () =>
  wrap(
    page({
      n: "7 / 8",
      heading: "5. Charge for the result",
      body: ["Charge only when the job is done.", "The buyer's biggest objection,", "“will this work?”, disappears."],
      panel: `${plate(BLUE_BG, 96, 400, S - 192, 406)}
      ${rect(150, 496, 190, 84, 20, "#FFFFFF", BORDER)}
      ${text("Ticket in", 245, 546, { size: 23, weight: 600, fill: INK })}
      ${arrow(348, 538, 420, 538, MUTED)}
      ${rect(428, 496, 204, 84, 20, "#FFFFFF", BORDER)}
      ${text("AI resolves it?", 530, 546, { size: 23, weight: 600, fill: INK })}
      ${arrow(642, 520, 716, 494, GREEN)}
      ${arrow(642, 560, 716, 606, "#B9BBCC")}
      ${rect(724, 452, 206, 76, 20, GREEN)}
      ${text("Billed $0.99", 827, 498, { size: 23, weight: 700, fill: "#FFFFFF" })}
      ${rect(724, 570, 206, 76, 20, "#FFFFFF", BORDER)}
      ${text("Billed $0", 827, 616, { size: 23, weight: 600, fill: MUTED })}
      ${text("Intercom's Fin: retention went 112% → 146%", S / 2, 762, { size: 24, weight: 600, fill: INK })}`,
      note: "no result, no bill",
    })
  );

/* ── 08 · recap ────────────────────────────────────────────────────── */

const RECAP = [
  ["1", "Pay for what you use", "Expansion", BLUE],
  ["2", "Free for one, paid for the team", "Acquisition", PURPLE],
  ["3", "Take a cut of the ecosystem", "Acquisition + lock-in", YELLOW],
  ["4", "Get paid when money moves", "Expansion", GREEN],
  ["5", "Charge for the result", "Faster sales", RED],
];

const recap = () =>
  wrap(`
  ${text("All five, side by side", S / 2, 150, { size: 54, weight: 700, fill: INK })}
  ${lines(["4 of the 5 drive expansion.", "That's why they compound."], S / 2, 226, { size: 31, lh: 45 })}
  ${RECAP.map(([n, title, lever, color], i) => {
    const y = 318 + i * 108;
    return (
      rect(96, y, S - 192, 88, 22, GREY_BG) +
      `<circle cx="160" cy="${y + 44}" r="25" fill="${color}"/>` +
      text(n, 160, y + 53, { size: 25, weight: 700, fill: "#FFFFFF" }) +
      text(title, 208, y + 42, { size: 26, weight: 600, fill: INK, anchor: "start" }) +
      text(lever, 208, y + 72, { size: 22, fill: BODY, anchor: "start" })
    );
  }).join("")}
  ${text("Full teardown, with sources → kartikbhalerao.com", S / 2, 924, { size: 32, fill: INK, family: HAND })}
  ${footer("8 / 8")}
`);

/* ── the 16:9 variant, for X ───────────────────────────────────────── */

const xBanner = () => {
  const W = 1600;
  const H = 900;
  const size = 68;
  const ls = ["5 monetization models", "that are secretly", "growth engines"];

  const boxes = ls.map((l, i) => {
    const w = tw(l, size, 700) + 52;
    const y = 266 + i * 92;
    return (
      rect(110, y - 58, w, 80, 18, HILITE) +
      text(l, 110 + 26, y, { size, weight: 700, fill: INK, anchor: "start" })
    );
  }).join("");

  const stats = [
    ["146%", "Intercom NRR", BLUE],
    ["76%", "of Shopify's revenue", GREEN],
    ["$5 : $1", "Toast payments", PURPLE],
  ]
    .map(([f, c, col], i) => {
      const y = 250 + i * 150;
      return (
        rect(1060, y, 420, 124, 26, GREY_BG) +
        text(f, 1096, y + 60, { size: 42, weight: 700, fill: col, anchor: "start" }) +
        text(c, 1096, y + 98, { size: 22, fill: BODY, anchor: "start" })
      );
    })
    .join("");

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">` +
    `<rect width="${W}" height="${H}" fill="#FFFFFF"/>` +
    text("GROWTH TEARDOWN", 110, 150, { size: 22, weight: 700, fill: MUTED, anchor: "start" }) +
    boxes +
    stats +
    text("By Kartik Bhalerao  ·  kartikbhalerao.com", 110, 700, { size: 26, weight: 600, fill: INK, anchor: "start" }) +
    `</svg>`
  );
};

/* ── PDF ───────────────────────────────────────────────────────────── */

/**
 * A minimal multi-page PDF, written by hand.
 *
 * LinkedIn's document carousel — the format both reference posts use — takes
 * a PDF and nothing else, and there is no PDF library in this project worth
 * adding for eight pages. Each page is one full-bleed JPEG embedded with
 * DCTDecode, which is the one image filter a PDF can carry verbatim: no
 * re-encoding, and none of the Flate predictor bookkeeping a PNG would need.
 */
async function buildPdf(svgs, file, w = S, h = S) {
  const objs = [];
  const add = (b) => {
    objs.push(Buffer.isBuffer(b) ? b : Buffer.from(b, "latin1"));
    return objs.length;
  };

  add(""); // 1 · catalog, filled in once the page ids are known
  add(""); // 2 · page tree

  const kids = [];
  for (const svg of svgs) {
    const jpg = await sharp(Buffer.from(svg))
      .jpeg({ quality: 92, chromaSubsampling: "4:4:4" })
      .toBuffer();

    const imgId = add(
      Buffer.concat([
        Buffer.from(
          `<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`,
          "latin1"
        ),
        jpg,
        Buffer.from("\nendstream", "latin1"),
      ])
    );

    const content = `q ${w} 0 0 ${h} 0 0 cm /Im0 Do Q`;
    const contentId = add(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`);
    kids.push(
      add(
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${w} ${h}] /Resources << /XObject << /Im0 ${imgId} 0 R >> >> /Contents ${contentId} 0 R >>`
      )
    );
  }

  objs[0] = Buffer.from("<< /Type /Catalog /Pages 2 0 R >>", "latin1");
  objs[1] = Buffer.from(
    `<< /Type /Pages /Kids [${kids.map((k) => `${k} 0 R`).join(" ")}] /Count ${kids.length} >>`,
    "latin1"
  );

  const parts = [Buffer.from("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n", "latin1")];
  let offset = parts[0].length;
  const offsets = [];

  objs.forEach((body, i) => {
    offsets.push(offset);
    const chunk = Buffer.concat([
      Buffer.from(`${i + 1} 0 obj\n`, "latin1"),
      body,
      Buffer.from("\nendobj\n", "latin1"),
    ]);
    parts.push(chunk);
    offset += chunk.length;
  });

  let xref = `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
  for (const o of offsets) xref += String(o).padStart(10, "0") + " 00000 n \n";
  xref += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${offset}\n%%EOF\n`;
  parts.push(Buffer.from(xref, "latin1"));

  await writeFile(file, Buffer.concat(parts));
}

/* ── render ────────────────────────────────────────────────────────── */

const SLIDES = [
  ["01-cover", cover()],
  ["02-hook", hook()],
  ["03-usage", model1()],
  ["04-freemium", model2()],
  ["05-ecosystem", model3()],
  ["06-payments", model4()],
  ["07-outcome", model5()],
  ["08-recap", recap()],
];

await mkdir(`${OUT}linkedin`, { recursive: true });
await mkdir(`${OUT}x`, { recursive: true });

for (const [name, svg] of SLIDES) {
  const file = `${OUT}linkedin/${name}.png`;
  await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(file);
  console.log("linkedin/" + name + ".png");
}

await sharp(Buffer.from(xBanner())).png({ compressionLevel: 9 }).toFile(`${OUT}x/cover-16x9.png`);
console.log("x/cover-16x9.png");

await buildPdf(SLIDES.map(([, svg]) => svg), `${OUT}linkedin/carousel.pdf`);
console.log("linkedin/carousel.pdf");

// The square set works on X too, so the deck is written once and linked.
await writeFile(
  `${OUT}README.md`,
  [
    "# Social banners",
    "",
    "External assets. Not imported by the site, and this folder is gitignored.",
    "",
    "Rebuild: `node banners/build.mjs`",
    "",
    "- `linkedin/carousel.pdf` — the eight pages as one PDF. This is what a",
    "  LinkedIn document carousel takes; upload it with the Document option.",
    "- `linkedin/*.png` — the same eight pages at 1080x1080, to post singly.",
    "- `x/cover-16x9.png` — 1600x900 for an X post. The square pages work on X",
    "  as well, up to four per post.",
    "",
    "Every figure is from the article, which carries the sources.",
    "",
  ].join("\n")
);
console.log("README.md");
