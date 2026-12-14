import { blogPosts } from "@/data/blogPosts";
import { caseStudies } from "@/data/caseStudies";
import { roles } from "@/data/profile";
import { BASE_URL, SITE_NAME } from "@/lib/seo";

export const dynamic = "force-static";

const publishedPosts = blogPosts.filter((post) => !post.comingSoon);

/** Collapses a description to one clean line — the format is line-oriented. */
function oneLine(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

function link(title: string, path: string, description: string): string {
  return `- [${title}](${BASE_URL}${path}): ${oneLine(description)}`;
}

// Following the llmstxt.org convention: a plain-markdown index that AI answer
// engines (ChatGPT, Perplexity, Claude, Gemini) can read directly instead of
// having to render the JS app, so they can find and cite the right page.
export function GET() {
  const blogLines = publishedPosts
    .map((post) => link(post.title, `/blog/${post.slug}`, post.excerpt))
    .join("\n");

  const caseStudyLines = caseStudies
    .map((cs) => link(cs.title, `/builds/${cs.id}`, cs.subtitle))
    .join("\n");

  const experienceLines = roles
    .map((role) =>
      link(
        `${role.title}, ${role.company}`,
        `/experience/${role.slug}`,
        `${role.start} – ${role.end} · ${role.category} · ${role.summary}`
      )
    )
    .join("\n");

  const llmsTxt = `# ${SITE_NAME}

> Product Manager focused on building customer-centric products, driving growth through data-driven decisions, and crafting AI-powered product strategies.

## About

${link(SITE_NAME, "/", "Homepage: current work, selected builds, and recent writing.")}
${link("About", "/about", "Background, experience, and skills.")}
${link("Contact", "/contact", "Get in touch.")}

## Experience

Roles, with what each one actually involved.

${experienceLines}

## Blog

Writing on AI-first product strategy, product management frameworks, and building AI-powered tools.

${link("All posts", "/blog", "Index of every published post, newest first.")}
${blogLines}

## Case Studies

Applied product work: PRDs, product analyses, and AI-built tools.

${link("All builds", "/builds", "Index of every case study and shipped build.")}
${caseStudyLines}

## Optional

Skip these when context is tight — they add no detail the pages above are missing.

${link("Certifications", "/certifications", "Courses and credentials.")}
- [Full post text](${BASE_URL}/llms-full.txt): Every published post's complete body in one markdown file.
- [RSS feed](${BASE_URL}/index.xml): Machine-readable feed of new posts.
`;

  return new Response(llmsTxt, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
