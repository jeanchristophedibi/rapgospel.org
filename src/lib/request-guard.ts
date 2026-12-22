const PRIVATE = /^(10\.|127\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|::1$|f[cd]|fe80:)/i;

/**
 * The visitor's address: the last public X-Forwarded-For entry, the one our reverse proxy appended.
 * The first entries are whatever the client sent, so trusting them let anyone pick an IP and skip the rate limits.
 */
export function clientIp(request: Request): string {
  const hops = (request.headers.get("x-forwarded-for") ?? "").split(",").map((h) => h.trim()).filter(Boolean);
  return hops.reverse().find((h) => !PRIVATE.test(h)) || request.headers.get("x-real-ip") || hops[0] || "";
}

/**
 * Browsers always send Origin on a cross-site POST. One from another site is refused;
 * a request without Origin is not a browser form, so it cannot be a CSRF.
 * Compared with the Host the browser asked for: behind the reverse proxy request.url holds the container's own address.
 */
export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  return origin.replace(/^https?:\/\//, "") === host;
}
