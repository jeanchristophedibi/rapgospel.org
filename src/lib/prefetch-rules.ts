// Public catalogue pages only: the same for every visitor, read-only, no session needed.
// Anything else (dashboard redirects, forms, sign-in, API routes) is never fetched ahead.
export const SECTIONS = ["/tracks", "/artists", "/playlists", "/releases"];
const PREFETCHABLE = /^\/(?:|about|search|(?:tracks|artists|playlists|releases|albums|articles)(?:\/(?!new$|recommend$)[^/]+)?)$/;
/** "all": hover + idle warm-up. "intent": only what the visitor points at. "none": Save-Data or 2G. */
export function prefetchBudget(connection?: { saveData?: boolean; effectiveType?: string }): "all" | "intent" | "none" {
  if (connection?.saveData || connection?.effectiveType?.includes("2g")) return "none";
  return connection?.effectiveType === "3g" ? "intent" : "all";
}

/** The path to prefetch for a link, or null when the link must be left alone. */
export function prefetchTarget(link: { href: string; target?: string; download?: unknown }, origin: string): string | null {
  if (link.target === "_blank" || link.download) return null;
  let url: URL;
  try {
    url = new URL(link.href, origin);
  } catch {
    return null;
  }
  if (url.origin !== origin || !PREFETCHABLE.test(url.pathname)) return null;
  return url.pathname + url.search;
}
