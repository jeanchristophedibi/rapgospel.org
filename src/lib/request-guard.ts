/** The visitor's address as the reverse proxy saw it (its first X-Forwarded-For entry). */
export function clientIp(request: Request): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "";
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
