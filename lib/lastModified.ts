import { execFileSync } from "node:child_process";

/**
 * Sitemap `lastmod` has to mean "this content changed", not "the site was
 * rebuilt". Google starts discounting the field across a whole site once it
 * catches one stamping build time onto pages that did not change — which also
 * costs the pages whose dates are honest. Git already records the only true
 * answer, so read it at build time instead of calling `new Date()`.
 */

const cache = new Map<string, string | undefined>();
let warnedNoGit = false;

/**
 * ISO date of the most recent commit touching any of `paths` (repo-relative).
 *
 * Returns undefined when git cannot answer — no repository in the build
 * environment, or every path is untracked. `lastmod` is optional in the
 * sitemap spec, and omitting it beats publishing a guess.
 */
export function lastCommitDate(...paths: string[]): string | undefined {
  const key = paths.join("\0");
  const cached = cache.get(key);
  if (cached !== undefined || cache.has(key)) return cached;

  let date: string | undefined;
  try {
    date =
      execFileSync("git", ["log", "-1", "--format=%cI", "--", ...paths], {
        cwd: process.cwd(),
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
      }).trim() || undefined;
  } catch {
    // git itself is unreachable — a build environment with no repository, not
    // merely an untracked path. Say so once: the sitemap stays valid but ships
    // with most of its `lastmod` dates missing, which is easy to not notice.
    if (!warnedNoGit) {
      warnedNoGit = true;
      console.warn(
        "[sitemap] git unavailable — lastmod will be omitted for routes with no declared date."
      );
    }
    date = undefined;
  }

  cache.set(key, date);
  return date;
}

/**
 * The later of a declared publish date and the last commit to the files that
 * render the page — so a post edited months after publication reports the
 * edit, not the original date.
 */
export function newestOf(
  declared: string | undefined,
  ...paths: string[]
): string | undefined {
  const committed = lastCommitDate(...paths);
  if (!declared) return committed;
  if (!committed) return declared;
  return new Date(committed) > new Date(declared) ? committed : declared;
}
