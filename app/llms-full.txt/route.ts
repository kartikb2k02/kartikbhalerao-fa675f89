import fs from "fs";
import path from "path";
import { blogPosts, type BlogPost } from "@/data/blogPosts";
import { BASE_URL, SITE_NAME } from "@/lib/seo";

export const dynamic = "force-static";

const publishedPosts = [...blogPosts]
  .filter((post) => !post.comingSoon)
  .sort((a, b) => (a.date < b.date ? 1 : -1));

/**
 * The companion to llms.txt: every post's full body in one markdown file, so
 * an answer engine can quote the actual argument instead of an excerpt.
 *
 * Deliberately NOT routed through lib/getMarkdownContent — that helper falls
 * back to generic placeholder prose when a post has no markdown file, which
 * would publish invented text under a real headline. Posts rendered by a
 * component get an honest summary block and a link to the page instead.
 */
function readMarkdown(slug: string): string | undefined {
  const filePath = path.join(process.cwd(), "content", "blog", `${slug}.md`);
  return fs.existsSync(filePath) ? fs.readFileSync(filePath, "utf-8") : undefined;
}

const isFence = (line: string) => /^\s*(```|~~~)/.test(line);

/**
 * Drops the body's leading H1 whatever it says — post.title is already emitted
 * as the heading, and the two are not always worded identically (one file
 * differs from its title only by a comma where the title has an em dash).
 */
function stripLeadingHeading(markdown: string): string {
  return markdown.replace(/^\s*#\s+\S.*(\r?\n|$)/, "").trim();
}

/**
 * Re-nests a post body so its top-level sections land at H3, one level below
 * the post's own H2 — the source files are inconsistent about whether a
 * section is `#` or `##`, and left alone that puts some sections at the same
 * level as the post title. Shifts by the body's own shallowest heading rather
 * than a fixed amount, so relative structure inside the post is preserved.
 *
 * Lines inside fenced code blocks are skipped: `#` there is a shell comment.
 */
function nestHeadings(markdown: string): string {
  const lines = markdown.split("\n");

  let inFence = false;
  let shallowest = Infinity;
  for (const line of lines) {
    if (isFence(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const match = /^(#{1,6})\s/.exec(line);
    if (match) shallowest = Math.min(shallowest, match[1].length);
  }

  const shift = 3 - shallowest;
  if (!Number.isFinite(shallowest) || shift <= 0) return markdown;

  inFence = false;
  return lines
    .map((line) => {
      if (isFence(line)) {
        inFence = !inFence;
        return line;
      }
      if (inFence) return line;
      return line.replace(
        /^(#{1,6})(\s)/,
        (_match, hashes: string, space: string) =>
          "#".repeat(Math.min(6, hashes.length + shift)) + space
      );
    })
    .join("\n");
}

function renderPost(post: BlogPost): string {
  const url = `${BASE_URL}/blog/${post.slug}`;
  const markdown = readMarkdown(post.slug);

  const header = [
    `## ${post.title}`,
    "",
    `Published: ${post.date} · ${post.readTime} · Category: ${post.category}`,
    `Tags: ${post.tags.join(", ")}`,
    `Source: ${url}`,
    "",
    "",
  ].join("\n");

  const faq =
    post.faq && post.faq.length > 0
      ? "\n\n### FAQ\n\n" +
        post.faq.map((item) => `**${item.question}**\n\n${item.answer}`).join("\n\n")
      : "";

  if (markdown) {
    return `${header}${nestHeadings(stripLeadingHeading(markdown))}${faq}`;
  }

  // Interactive post with no markdown source of its own.
  return `${header}${post.excerpt}

_This post is an interactive page; read the full article at ${url}._${faq}`;
}

export function GET() {
  const body = `# ${SITE_NAME} — full post text

> Every published post from ${BASE_URL}/blog in one file. Index and the rest of
> the site: ${BASE_URL}/llms.txt

${publishedPosts.map(renderPost).join("\n\n---\n\n")}
`;

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
