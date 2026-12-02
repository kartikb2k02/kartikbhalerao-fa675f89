/**
 * The halftone cloud shared by the social cards — the home profile card
 * (scripts/make-og-profile.mjs) and the per-post blog banners
 * (scripts/make-blog-banners.mjs).
 *
 * The cloud is drawn, not photographed: a density field of soft elliptical
 * blobs plus fractal value noise, sampled on a fixed grid, one circle per
 * cell with radius and colour driven by the field. Everything is seeded, so
 * a given seed always produces the same cloud — regenerating a card is a
 * no-op in the diff rather than a fresh render.
 */

/* ------------------------------------------------------------- tokens --
   Type is set in a system stack rather than Geist throughout: librsvg does
   not load @font-face, so a webfont would fall back silently mid-render. */

export const PAPER = "#fbfaf6";
export const INK = "#1c1c1c";
export const MUTED = "#6e6e6e";
export const SANS = "Helvetica Neue, Helvetica, Arial, sans-serif";

/** SVG is XML: an unescaped "&" in a title aborts the whole render. */
export const esc = (s) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/* -------------------------------------------------------------- noise --*/

function mulberry32(seed) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Stable 32-bit hash, so a post's slug can pick its own cloud. */
export function hashSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const LATTICE = 64;
const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
const lerp = (a, b, t) => a + (b - a) * t;

const smoothstep = (edge0, edge1, x) => {
  const t = Math.min(1, Math.max(0, edge0 === edge1 ? 0 : (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
};

function makeNoise(seed) {
  const rand = mulberry32(seed);
  const lattice = Array.from({ length: LATTICE * LATTICE }, () => rand());

  const at = (ix, iy) =>
    lattice[(((iy % LATTICE) + LATTICE) % LATTICE) * LATTICE + (((ix % LATTICE) + LATTICE) % LATTICE)];

  /** Smooth value noise over the lattice, tiling on LATTICE. */
  const noise = (x, y) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const xf = fade(x - xi);
    const yf = fade(y - yi);
    return lerp(
      lerp(at(xi, yi), at(xi + 1, yi), xf),
      lerp(at(xi, yi + 1), at(xi + 1, yi + 1), xf),
      yf
    );
  };

  /** Four octaves, each half the amplitude and twice the frequency. */
  return (x, y) => {
    let sum = 0;
    let amp = 0.5;
    let freq = 1;
    for (let o = 0; o < 4; o++) {
      sum += amp * noise(x * freq, y * freq);
      amp *= 0.5;
      freq *= 2;
    }
    return sum;
  };
}

/* ------------------------------------------------------------ shaping --
   Soft elliptical blobs give the cloud its overall mass; the noise only
   breaks up the edges. Coordinates are fractions of the frame, so the
   shape survives a change of output size. */

export const BLOBS = [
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

/* ------------------------------------------------------------- colour --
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

/**
 * Returns the `<circle>` soup for one cloud.
 *
 * `fadeStart`/`fadeEnd` are fractions of the height: the cloud is at full
 * strength above fadeStart and gone below fadeEnd, which is how the same
 * field serves a card with a one-line byline and one with a three-line
 * headline. `jitter` nudges the blob centres so sibling cards (one per
 * post) do not all carry an identical silhouette.
 */
export function halftone({
  W,
  H,
  seed = 20261202,
  fadeStart = 0.34,
  fadeEnd = 0.78,
  step = 10,
  rMax = 4.4,
  floor = 0.055,
  jitter = 0,
}) {
  const fbm = makeNoise(seed);

  const wobble = mulberry32(seed ^ 0x5f3759df);
  const blobs = BLOBS.map(([cx, cy, rx, ry, w]) =>
    jitter === 0
      ? [cx, cy, rx, ry, w]
      : [
          cx + (wobble() - 0.5) * jitter,
          cy + (wobble() - 0.5) * jitter * 0.6,
          rx * (1 + (wobble() - 0.5) * jitter),
          ry * (1 + (wobble() - 0.5) * jitter),
          w,
        ]
  );

  const mass = (u, v) => {
    let sum = 0;
    for (const [cx, cy, rx, ry, weight] of blobs) {
      const dx = (u - cx) / rx;
      const dy = (v - cy) / ry;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d < 1) sum += weight * Math.pow(1 - d * d, 2);
    }
    return sum;
  };

  const density = (u, v) => {
    // The noise lattice is sampled on a vertically stretched grid, so the
    // wisps run in tall lobes rather than the horizontal bands an isotropic
    // sample gives at this aspect ratio.
    const n = fbm(u * 10.5, v * 5.5 + 3.1); // ~0.1 – 0.9
    const raw = mass(u, v) * 0.9 + (n - 0.46) * 1.45;
    return Math.min(1, Math.max(0, raw)) * (1 - smoothstep(fadeStart, fadeEnd, v));
  };

  const out = [];
  const bottom = H * Math.min(1, fadeEnd + 0.02);
  for (let y = step / 2; y < bottom; y += step) {
    for (let x = step / 2; x < W; x += step) {
      const d = density(x / W, y / H);
      if (d < floor) continue;
      const r = rMax * Math.pow(d, 0.72);
      if (r < 0.35) continue;
      const opacity = Math.min(1, 0.3 + d * 0.95);
      out.push(
        `<circle cx="${x}" cy="${y}" r="${r.toFixed(2)}" fill="${dotColour(d)}" fill-opacity="${opacity.toFixed(2)}"/>`
      );
    }
  }
  return out.join("");
}
