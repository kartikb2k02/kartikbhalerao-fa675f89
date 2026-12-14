import type { MetadataRoute } from "next";
import { BASE_URL } from "@/lib/seo";

export const dynamic = "force-static";

/**
 * Explicit per-bot allow rules — including AI answer engines / assistants
 * (GEO) — so crawl access is never left to a wildcard default.
 *
 * IMPORTANT, before adding any `Disallow` here: robots.txt matching picks the
 * single most specific matching group and ignores every other one. Rules do
 * not cascade. A `Disallow` added to the `*` group below therefore applies to
 * nobody on this list — Googlebot, GPTBot and the rest match their own group
 * and stop looking. Anything that must actually be excluded has to be added to
 * every group, so put it in `SHARED_DISALLOW` rather than on one rule.
 *
 * `Google-Extended` and `Applebot-Extended` are not crawlers: they are the
 * opt-out tokens for Gemini and Apple Intelligence *model training*. Allowing
 * them is a deliberate opt-in to being trained on, taken for reach alongside
 * the answer-engine bots. Move them to a `disallow` rule to opt back out —
 * neither one affects search indexing either way.
 */
const EXPLICIT_ALLOW_BOTS = [
  "Googlebot",
  "Bingbot",
  "Twitterbot",
  "facebookexternalhit",
  "GPTBot",
  "ChatGPT-User",
  "OAI-SearchBot",
  "ClaudeBot",
  "Claude-Web",
  "anthropic-ai",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot-Extended",
  "Bytespider",
  "CCBot",
];

/** Applied to every group, including `*`. See the note above. */
const SHARED_DISALLOW: string[] = [];

export default function robots(): MetadataRoute.Robots {
  const rule = (userAgent: string) => ({
    userAgent,
    allow: "/",
    ...(SHARED_DISALLOW.length > 0 ? { disallow: SHARED_DISALLOW } : {}),
  });

  return {
    rules: [...EXPLICIT_ALLOW_BOTS.map(rule), rule("*")],
    // Google and Bing accept an RSS feed on a Sitemap line, which gives the
    // posts a second discovery path that updates the moment one ships.
    sitemap: [`${BASE_URL}/sitemap.xml`, `${BASE_URL}/index.xml`],
  };
}
