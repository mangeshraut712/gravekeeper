/** Public resources only: no credentials, query strings, or local addresses. */
export function normalizePublicUrl(input: string): string | null {
  if (input.length > 2048) return null;
  try {
    const url = new URL(input.trim());
    if (
      !["http:", "https:"].includes(url.protocol) ||
      url.username ||
      url.password ||
      url.port ||
      url.search
    )
      return null;
    const host = url.hostname.toLowerCase().replace(/\.$/, "");
    if (
      // Only one DNS root dot is optional; "example.com.." would normalize to a
      // different URL on a second pass, so client and server copies would diverge.
      host.endsWith(".") ||
      !host.includes(".") ||
      host.includes(":") ||
      /^\d+(\.\d+){3}$/.test(host) ||
      /\.(localhost|local|internal|test|invalid)$/.test(host)
    )
      return null;
    // Return the host the checks above validated: the DNS root dot is stripped so
    // one host maps to one canonical resource URL (permalinks, receipts, CDX queries).
    url.hostname = host;
    url.hash = "";
    // A bare "?" has an empty search, so it passed the check above but stayed in href.
    url.search = "";
    // A literal * is accepted by URL parsing but is a CDX prefix wildcard, not one page.
    if (url.href.includes("*")) return null;
    return url.href;
  } catch {
    return null;
  }
}

export function isGitHubRepository(owner: string, repo: string): boolean {
  return (
    /^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?$/i.test(owner) &&
    /^[a-z\d_.-]{1,100}$/i.test(repo) &&
    ![".", ".."].includes(repo)
  );
}
