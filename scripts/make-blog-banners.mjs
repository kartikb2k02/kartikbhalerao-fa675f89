/**
 * Renders one social banner per blog post, in the same halftone-on-cream
 * system as the home card (scripts/make-og-profile.mjs).
 *
 *   node scripts/make-blog-banners.mjs
 *
 * Output lands in public/lovable-uploads/blog/<slug>.webp. Re-run after
 * adding or renaming a post.
 *
 * These are link-preview images only — nothing on the site renders them —
 * so they are cut at 1200×630, the size every crawler expects, rather than
 * the 16:9 the old photographic banners used.
 *
 * Each post seeds its own cloud off its slug, so sibling posts do not all
 * share one silhouette while any single post stays stable across runs.
 */

import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";
import { halftone, hashSeed, esc, PAPER, INK, MUTED, SANS } from "./lib/halftone.mjs";

const OUT_DIR = "public/lovable-uploads/blog";
const AVATAR = path.join(process.cwd(), "public", "kartik.webp");

const W = 1200;
const H = 630;

const PAD = 84; // left margin, shared with the home card
const MAX_TEXT = W - PAD * 2;

const AV_D = 52; // byline avatar
const AV_CY = H - 70;
const TITLE_BASELINE = H - 150; // last line of the headline sits here

// Pull title + slug straight out of the data file so this cannot drift.
const src = fs.readFileSync("data/blogPosts.ts", "utf8");
const posts = [];
const re = /title:\s*"((?:[^"\\]|\\.)*)"[\s\S]*?slug:\s*"([^"]+)"/g;
let m;
while ((m = re.exec(src)) !== null) {
  posts.push({ title: m[1].replace(/\\"/g, '"'), slug: m[2] });
}

// Rough advance width for Helvetica Neue Bold, good enough for wrapping.
const CHAR_W = 0.53;

function wrap(title, fontSize, maxWidth) {
  const perLine = Math.floor(maxWidth / (fontSize * CHAR_W));
  const words = title.split(/\s+/);
  const lines = [];
  let line = "";
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (candidate.length <= perLine) {
      line = candidate;
    } else {
      if (line) lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** Step the size down until the headline fits in at most three lines. */
function layout(title) {
  for (const size of [60, 54, 48, 44]) {
    const lines = wrap(title, size, MAX_TEXT);
    if (lines.length <= 3) return { size, lines };
  }
  return { size: 40, lines: wrap(title, 40, MAX_TEXT) };
}

const avatarPng = await sharp(AVATAR)
  .resize(AV_D * 2, AV_D * 2, { fit: "cover" })
  .modulate({ saturation: 0.55 })
  .png()
  .toBuffer();
const avatarUri = `data:image/png;base64,${avatarPng.toString("base64")}`;

fs.mkdirSync(OUT_DIR, { recursive: true });

for (const { title, slug } of posts) {
  const { size, lines } = layout(title);
  const leading = Math.round(size * 1.18);
  const firstBaseline = TITLE_BASELINE - (lines.length - 1) * leading;

  const headline = lines
    .map(
      (line, i) =>
        `<tspan x="${PAD}" y="${firstBaseline + i * leading}">${esc(line)}</tspan>`
    )
    .join("");

  // A three-line headline climbs toward the cloud, so the cloud is pulled
  // up to match rather than letting the two collide.
  const fadeEnd = lines.length >= 3 ? 0.44 : 0.52;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <clipPath id="avatarClip">
      <circle cx="${PAD + AV_D / 2}" cy="${AV_CY}" r="${AV_D / 2}"/>
    </clipPath>
  </defs>

  <rect width="${W}" height="${H}" fill="${PAPER}"/>

  <g>${halftone({ W, H, seed: hashSeed(slug), fadeStart: 0.14, fadeEnd, jitter: 0.1 })}</g>

  <text font-family="${SANS}" font-size="${size}" font-weight="600"
        letter-spacing="-1.4" fill="${INK}">${headline}</text>

  <image href="${avatarUri}"
         x="${PAD}" y="${AV_CY - AV_D / 2}" width="${AV_D}" height="${AV_D}"
         preserveAspectRatio="xMidYMid slice" clip-path="url(#avatarClip)"/>
  <circle cx="${PAD + AV_D / 2}" cy="${AV_CY}" r="${AV_D / 2 - 0.5}"
          fill="none" stroke="${INK}" stroke-opacity="0.1" stroke-width="1"/>
  <text x="${PAD + AV_D + 20}" y="${AV_CY + 9}" font-family="${SANS}"
        font-size="25" fill="${MUTED}">Kartik Bhalerao</text>
</svg>`;

  const out = path.join(OUT_DIR, `${slug}.webp`);
  // Thousands of hard-edged dots are the worst case for a lossy codec:
  // at q90 these came out 2.5x the size of the photographic banners they
  // replace. q80/effort 6 holds the dots cleanly at a third less weight.
  await sharp(Buffer.from(svg)).webp({ quality: 80, effort: 6 }).toFile(out);

  // lib/seo.ts#toOgImage prefers a same-name PNG when one exists, so any
  // post that has a sibling needs it regenerated too — otherwise that post
  // alone keeps serving the previous banner while the rest update.
  const png = path.join(OUT_DIR, `${slug}.png`);
  const hasSibling = fs.existsSync(png);
  if (hasSibling) {
    await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(png);
  }

  const kb = (fs.statSync(out).size / 1024).toFixed(0);
  console.log(
    `  ${slug}.webp  ${size}px / ${lines.length} line(s)  ${kb}kb${hasSibling ? "  (+png)" : ""}`
  );
}

console.log(`\nwrote ${posts.length} banners to ${OUT_DIR}`);
