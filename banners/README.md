# Social banners

External assets. Not imported by the site, and this folder is gitignored.

Rebuild: `node banners/build.mjs`

- `linkedin/carousel.pdf` — the eight pages as one PDF. This is what a
  LinkedIn document carousel takes; upload it with the Document option.
- `linkedin/*.png` — the same eight pages at 1080x1080, to post singly.
- `x/cover-16x9.png` — 1600x900 for an X post. The square pages work on X
  as well, up to four per post.

Every figure is from the article, which carries the sources.

## How to rank in Google AI Mode

`node banners/ai-mode.mjs`

- `linkedin/ai-mode-banner.png` — 1200x627, the landscape slot a LinkedIn
  post attachment takes. One image, not a carousel.

It takes the article's own identity (near-black, one electric blue)
rather than the white look of the monetization set: LinkedIn is a wall of
white cards, so a dark banner is what stops a thumb, and the reader lands
on a page that looks like what they tapped.
