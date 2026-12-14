import type { MetadataRoute } from "next";
import { blogPosts } from "@/data/blogPosts";
import { caseStudies } from "@/data/caseStudies";
import { roles } from "@/data/profile";
import { BASE_URL } from "@/lib/seo";
import { lastCommitDate, newestOf } from "@/lib/lastModified";

export const dynamic = "force-static";

const publishedPosts = blogPosts.filter((post) => !post.comingSoon);

/** The newest post is the best evidence of when /blog last changed. */
const latestPostDate = publishedPosts.reduce<string | undefined>(
  (newest, post) =>
    !newest || new Date(post.date) > new Date(newest) ? post.date : newest,
  undefined
);

/**
 * Each route's `lastmod` comes from the last commit to the files that actually
 * produce it, so a rebuild on unchanged content reports an unchanged date.
 * Deliberately content-first: the data module and the components that render
 * the page's own content, not shared chrome or global CSS.
 */
const staticRoutes: {
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
  lastModified?: string;
}[] = [
  {
    path: "/",
    changeFrequency: "weekly",
    priority: 1,
    lastModified: lastCommitDate("app/page.tsx", "components/home", "data/profile.ts"),
  },
  {
    path: "/blog",
    changeFrequency: "weekly",
    priority: 0.9,
    lastModified: newestOf(latestPostDate, "app/blog/page.tsx", "data/blogPosts.ts"),
  },
  {
    path: "/builds",
    changeFrequency: "monthly",
    priority: 0.9,
    lastModified: lastCommitDate("app/builds/page.tsx", "data/caseStudies.ts"),
  },
  {
    path: "/about",
    changeFrequency: "monthly",
    priority: 0.8,
    lastModified: lastCommitDate("app/about/page.tsx", "components/about", "data/profile.ts"),
  },
  {
    path: "/certifications",
    changeFrequency: "yearly",
    priority: 0.5,
    lastModified: lastCommitDate("app/certifications/page.tsx", "data/certifications.ts"),
  },
  {
    path: "/contact",
    changeFrequency: "yearly",
    priority: 0.6,
    lastModified: lastCommitDate("app/contact/page.tsx", "components/ContactForm.tsx"),
  },
];

/**
 * Builds whose body is a bespoke component rather than the shared detail view.
 * Everything else changes only when data/caseStudies.ts changes.
 */
const CASE_STUDY_SOURCES: Record<string, string[]> = {
  "neo-health": ["components/NeoHealthDetail.tsx", "data/neoHealth.ts"],
  "notion-growth-story": ["components/NotionGrowthDetail.tsx"],
  "chatly-prd": ["components/ChatlyPRDDetail.tsx", "data/chatlyPRD.ts"],
};

/** Posts rendered by a component instead of a markdown file in content/blog. */
const POST_SOURCES: Record<string, string[]> = {
  "post-quantum-is-now-post-ai": ["components/PostQuantumDetail.tsx", "components/postquantum"],
  "how-to-rank-in-google-ai-mode": ["components/AiModeRankingDetail.tsx", "components/aimode"],
  "monetization-models-growth-engines": [
    "components/MonetizationGrowthDetail.tsx",
    "components/monetization",
  ],
};

/** Drops the key entirely when undefined, so no `<lastmod>` is emitted. */
function withLastModified(
  url: string,
  lastModified: string | undefined,
  rest: Omit<MetadataRoute.Sitemap[number], "url" | "lastModified">
): MetadataRoute.Sitemap[number] {
  return { url, ...(lastModified ? { lastModified } : {}), ...rest };
}

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...staticRoutes.map(({ path, lastModified, ...rest }) =>
      withLastModified(`${BASE_URL}${path}`, lastModified, rest)
    ),

    ...publishedPosts.map((post) =>
      withLastModified(
        `${BASE_URL}/blog/${post.slug}`,
        newestOf(
          post.date,
          ...(POST_SOURCES[post.slug] ?? [`content/blog/${post.slug}.md`])
        ),
        { changeFrequency: "yearly", priority: 0.7 }
      )
    ),

    ...caseStudies.map((cs) =>
      withLastModified(
        `${BASE_URL}/builds/${cs.id}`,
        lastCommitDate("data/caseStudies.ts", ...(CASE_STUDY_SOURCES[cs.id] ?? [])),
        { changeFrequency: "yearly", priority: 0.7 }
      )
    ),

    // Prerendered by app/experience/[slug]/page.tsx — these were built and
    // reachable but listed nowhere a crawler looks.
    ...roles.map((role) =>
      withLastModified(
        `${BASE_URL}/experience/${role.slug}`,
        lastCommitDate("app/experience/[slug]/page.tsx", "data/profile.ts"),
        { changeFrequency: "yearly", priority: 0.6 }
      )
    ),
  ];
}
