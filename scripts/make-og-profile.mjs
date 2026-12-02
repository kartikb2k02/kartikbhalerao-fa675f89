/**
 * Generates the profile-style social card at public/og/home.png — the card
 * a link preview shows for the site root.
 *
 *   node scripts/make-og-profile.mjs
 *
 * A halftone blue cloud over cream paper, with the avatar, name and role
 * sitting on the baseline. The cloud itself lives in scripts/lib/halftone.mjs,
 * shared with the per-post blog banners.
 */

import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { halftone, esc, PAPER, INK, MUTED, SANS } from "./lib/halftone.mjs";

const OUT = path.join(process.cwd(), "public", "og", "home.png");
const AVATAR = path.join(process.cwd(), "public", "kartik.webp");

const W = 1200;
const H = 630;

const NAME = "Kartik Bhalerao";
const ROLE = "Growth & Product";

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

  <g>${halftone({ W, H })}</g>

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
