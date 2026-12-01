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

- `linkedin/ai-mode-banner.png` — 1080x1350, the 4:5 portrait slot, which
  is the most feed height LinkedIn gives a single image. One image, not a
  carousel.

Built to the skeleton of the reference post it was briefed against ("3
Step User Activation"): warm off-white with a graph-paper grid, one
chunky headline, a hero diagram carrying the argument, elbow connectors
dropping into three pastel cards, author and avatar bottom right.

The point of that format is that it EXPLAINS rather than announces. The
hero is the report's own mechanism — one question fans out into several
searches, they come back as one answer citing 14–16 domains, and almost
nobody clicks. The three cards are the findings that decide whether you
are in that answer, which is why their connectors come off the answer
and not off the headline.
