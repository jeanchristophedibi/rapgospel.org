import { cookies } from "next/headers";
import { BACKEND_AUTH_COOKIE_NAME } from "@/lib/auth-constants";
import { fetchApi } from "@/lib/api-base-url";
import { clientIp, isSameOrigin } from "@/lib/request-guard";

// Anonymous reads the API itself marks "public" are kept in memory for a short time: filters, pagination and
// the player's first call stop paying a round trip to the API on every visitor. Never used with a session.
const PUBLIC_TTL_MS = 30_000;
const PUBLIC_MAX = 300;
const publicCache = new Map<string, { until: number; body: string; type: string; cache: string }>();

// Forwards signed-in calls to the API, adding the token from the httpOnly cookie.
async function forward(request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const isRead = request.method === "GET" || request.method === "HEAD";

  // The cookie is SameSite=Lax; this also rejects cross-site writes from older browsers.
  if (!isRead && !isSameOrigin(request)) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }
  // Only plain path segments reach the API.
  if (path.some((segment) => segment === "." || segment === ".." || segment.includes("/") || segment.includes("\\"))) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  const headers = new Headers();
  for (const name of ["content-type", "accept-language", "user-agent"]) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }
  // Always JSON: without it Laravel answers a validation error with a redirect, which a streamed body cannot follow.
  headers.set("accept", "application/json");
  const token = (await cookies()).get(BACKEND_AUTH_COOKIE_NAME)?.value;
  if (token) headers.set("authorization", `Bearer ${token}`);
  const ip = clientIp(request);
  if (ip) headers.set("x-rg-client-ip", ip); // trusted by the API only with the shared key
  const country = request.headers.get("cf-ipcountry"); // set by the proxy in front of the site, when there is one
  if (country) headers.set("cf-ipcountry", country); // a listen keeps this two-letter code, never the address

  const target = `/${path.map(encodeURIComponent).join("/")}${new URL(request.url).search}`;
  const cacheKey = request.method === "GET" && !token ? `${headers.get("accept-language") ?? ""} ${target}` : null;
  const hit = cacheKey ? publicCache.get(cacheKey) : undefined;
  if (hit && hit.until > Date.now()) {
    return new Response(hit.body, { headers: { "content-type": hit.type, "cache-control": hit.cache } });
  }

  try {
    const upstream = await fetchApi(target, {
      method: request.method,
      headers,
      body: isRead ? undefined : request.body,
      // @ts-expect-error Node's fetch needs this to stream a request body
      duplex: "half",
      cache: "no-store",
      redirect: "manual",
    });
    const out = new Headers({ "content-type": upstream.headers.get("content-type") ?? "application/json" });
    // Public reads keep the API's cache policy; anything tied to a user stays private.
    const cache = upstream.headers.get("cache-control");
    out.set("cache-control", isRead && !token && cache ? cache : "private, no-store");
    if (cacheKey && upstream.status === 200 && cache && /\bpublic\b/.test(cache)) {
      const body = await upstream.text();
      if (publicCache.size >= PUBLIC_MAX) publicCache.delete(publicCache.keys().next().value as string); // drop the oldest
      publicCache.set(cacheKey, { until: Date.now() + PUBLIC_TTL_MS, body, type: out.get("content-type") as string, cache });
      return new Response(body, { headers: out });
    }
    return new Response(upstream.body, { status: upstream.status, headers: out });
  } catch {
    return Response.json({ error: "Service unavailable" }, { status: 502 });
  }
}

export { forward as GET, forward as POST, forward as PUT, forward as PATCH, forward as DELETE };
