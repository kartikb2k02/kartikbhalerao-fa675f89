/**
 * Generates the profile-style social card at public/og/home.png.
 *
 * A halftone blue cloud over cream paper, with the avatar, name and role
 * sitting on the baseline — the card a link preview shows for the site root.
 *
 *   node scripts/make-og-profile.mjs
 *
 * The cloud is drawn, not photographed: a density field (a few soft blobs
 * plus fractal value noise) sampled on a fixed grid, one circle per cell,
 * radius and colour driven by the field. Deterministic, so regenerating it
 * produces the same bytes.
 *
 * Type is set in a system stack rather than Geist for the same reason as
 * scripts/make-og.mjs: librsvg does not load @font-face.
 */

import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const OUT = path.join(process.cwd(), "public", "og", "home.png");
const AVATAR = path.join(process.cwd(), "public", "kartik.webp");

const W = 1200;
const H = 630;

const PAPER = "#fbfaf6";
const INK = "#1c1c1c";
const MUTED = "#6e6e6e";

const SANS = "Helvetica Neue, Helvetica, Arial, sans-serif";

const NAME = "Kartik Bhalerao";
const ROLE = "Growth & Product";

/** SVG is XML: an unescaped "&" in the name or role aborts the render. */
const esc = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/* ---------------------------------------------------------------- noise --
   A small seeded value-noise lattice. Math.random would make the output
   differ on every run, which defeats regenerating the file in a diff. */

function mulberry32(seed) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const LATTICE = 64;
const rand = mulberry32(20261202);
const lattice = Array.from({ length: LATTICE * LATTICE }, () => rand());

const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
const lerp = (a, b, t) => a + (b - a) * t;

/** Smooth value noise over the lattice, tiling on LATTICE. */
function noise(x, y) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = fade(x - xi);
  const yf = fade(y - yi);
  const at = (ix, iy) =>
    lattice[(((iy % LATTICE) + LATTICE) % LATTICE) * LATTICE + (((ix % LATTICE) + LATTICE) % LATTICE)];
  return lerp(
    lerp(at(xi, yi), at(xi + 1, yi), xf),
    lerp(at(xi, yi + 1), at(xi + 1, yi + 1), xf),
    yf
  );
}

/** Four octaves, each half the amplitude and twice the frequency. */
function fbm(x, y) {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  for (let o = 0; o < 4; o++) {
    sum += amp * noise(x * freq, y * freq);
    amp *= 0.5;
    freq *= 2;
  }
  return sum;
}

/* --------------------------------------------------------------- shaping --
   Soft elliptical blobs give the cloud its overall mass; the noise above
   only breaks up the edges. Coordinates are fractions of the frame so the
   layout survives a change of output size. */

const BLOBS = [
  // [cx, cy, rx, ry, weight]
  [0.44, 0.14, 0.11, 0.34, 1.15], // the core: a tall column, top centre
  [0.46, 0.05, 0.16, 0.18, 0.7],
  [0.36, 0.3, 0.17, 0.26, 0.5],
  [0.57, 0.22, 0.15, 0.3, 0.55],
  [0.66, 0.06, 0.16, 0.2, 0.46],
  [0.8, 0.16, 0.19, 0.28, 0.42],
  [0.93, 0.06, 0.14, 0.2, 0.34],
  [0.24, 0.1, 0.15, 0.22, 0.42],
  [0.09, 0.2, 0.17, 0.3, 0.4],
  [0.0, 0.08, 0.12, 0.2, 0.3],
  [0.7, 0.4, 0.16, 0.18, 0.24],
  [0.18, 0.42, 0.14, 0.16, 0.22],
  // Negative weights punch cream holes through the mass, which is what
  // keeps it reading as cloud rather than as a filled band.
  [0.16, 0.0, 0.12, 0.12, -0.5],
  [0.3, 0.17, 0.09, 0.14, -0.42],
  [0.73, 0.22, 0.08, 0.12, -0.38],
  [0.52, 0.34, 0.1, 0.12, -0.34],
  [0.98, 0.3, 0.1, 0.14, -0.3],
];

function blobs(u, v) {
  let sum = 0;
  for (const [cx, cy, rx, ry, weight] of BLOBS) {
    const dx = (u - cx) / rx;
    const dy = (v - cy) / ry;
    const d = Math.sqrt(dx * dx + dy * dy);
    if (d < 1) sum += weight * Math.pow(1 - d * d, 2);
  }
  return sum;
}

const smoothstep = (edge0, edge1, x) => {
  const t = Math.min(1, Math.max(0, (edge0 === edge1 ? 0 : (x - edge0) / (edge1 - edge0))));
  return t * t * (3 - 2 * t);
};

/** Full strength through the top band, gone by the time the name starts. */
function curtain(v) {
  return 1 - smoothstep(0.34, 0.78, v);
}

function density(u, v) {
  // The noise lattice is sampled on a vertically stretched grid, so the
  // wisps run in tall lobes rather than the horizontal bands an isotropic
  // sample gives at this aspect ratio.
  const n = fbm(u * 10.5, v * 5.5 + 3.1); // ~0.1 – 0.9
  const mass = blobs(u, v);
  const raw = mass * 0.9 + (n - 0.46) * 1.45;
  return Math.min(1, Math.max(0, raw)) * curtain(v);
}

/* ---------------------------------------------------------------- colour --
   Pale periwinkle at the edges through to a saturated blue in the core,
   matching the site's accent family rather than a flat single blue. */

const EDGE = [148, 174, 232];
const MID = [61, 107, 226];
const CORE = [26, 58, 183];

function dotColour(d) {
  const [a, b, t] = d < 0.55 ? [EDGE, MID, d / 0.55] : [MID, CORE, (d - 0.55) / 0.45];
  const ch = (i) => Math.round(lerp(a[i], b[i], t));
  return `rgb(${ch(0)},${ch(1)},${ch(2)})`;
}

/* ------------------------------------------------------------------ draw --*/

const STEP = 10; // grid pitch in px
const R_MAX = 4.4; // radius of a fully dense dot
const FLOOR = 0.055; // below this the dot is dropped entirely

function halftone() {
  const out = [];
  for (let y = STEP / 2; y < H * 0.8; y += STEP) {
    for (let x = STEP / 2; x < W; x += STEP) {
      const d = density(x / W, y / H);
      if (d < FLOOR) continue;
      const r = R_MAX * Math.pow(d, 0.72);
      if (r < 0.35) continue;
      const opacity = Math.min(1, 0.3 + d * 0.95);
      out.push(
        `<circle cx="${x}" cy="${y}" r="${r.toFixed(2)}" fill="${dotColour(d)}" fill-opacity="${opacity.toFixed(2)}"/>`
      );
    }
  }
  return out.join("");
}

/* ---------------------------------------------------------------- layout --*/

const AV_D = 112; // avatar diameter
const AV_X = 84; // avatar left edge
const AV_CY = H - 142; // avatar centre, vertically
const TEXT_X = AV_X + AV_D + 36;

const avatarPng = await sharp(AVATAR)
  .resize(AV_D * 2, AV_D * 2, { fit: "cover" })
  .modulate({ saturation: 0.55 })
  .png()
  .toBuffer();

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <clipPath id="avatarClip">
      <circle cx="${AV_X + AV_D / 2}" cy="${AV_CY}" r="${AV_D / 2}"/>
    </clipPath>
  </defs>

  <rect width="${W}" height="${H}" fill="${PAPER}"/>

  <g>${halftone()}</g>

  <image href="data:image/png;base64,${avatarPng.toString("base64")}"
         x="${AV_X}" y="${AV_CY - AV_D / 2}" width="${AV_D}" height="${AV_D}"
         preserveAspectRatio="xMidYMid slice" clip-path="url(#avatarClip)"/>
  <circle cx="${AV_X + AV_D / 2}" cy="${AV_CY}" r="${AV_D / 2 - 0.5}"
          fill="none" stroke="${INK}" stroke-opacity="0.1" stroke-width="1"/>

  <text x="${TEXT_X}" y="${AV_CY + 2}" font-family="${SANS}" font-size="64"
        font-weight="600" letter-spacing="-1.6" fill="${INK}">${esc(NAME)}</text>
  <text x="${TEXT_X}" y="${AV_CY + 48}" font-family="${SANS}" font-size="27"
        fill="${MUTED}">${esc(ROLE)}</text>
</svg>`;

fs.mkdirSync(path.dirname(OUT), { recursive: true });
await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(OUT);

const { size } = fs.statSync(OUT);
console.log(`og/home.png  ${W}×${H}  ${Math.round(size / 1024)}K`);
