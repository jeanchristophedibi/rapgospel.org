import { cookies } from "next/headers";
import { BACKEND_AUTH_COOKIE_NAME } from "@/lib/auth-constants";
import { fetchApi } from "@/lib/api-base-url";

// Forwards signed-in calls to the API, adding the token from the httpOnly cookie.
async function forward(request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const isRead = request.method === "GET" || request.method === "HEAD";

  // The cookie is SameSite=Lax; this also rejects cross-site writes from older browsers.
  const origin = request.headers.get("origin");
  if (!isRead && origin && origin !== new URL(request.url).origin) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  const headers = new Headers();
  for (const name of ["accept", "content-type", "accept-language"]) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }
  const token = (await cookies()).get(BACKEND_AUTH_COOKIE_NAME)?.value;
  if (token) headers.set("authorization", `Bearer ${token}`);

  try {
    const upstream = await fetchApi(`/${path.map(encodeURIComponent).join("/")}${new URL(request.url).search}`, {
      method: request.method,
      headers,
      body: isRead ? undefined : request.body,
      // @ts-expect-error Node's fetch needs this to stream a request body
      duplex: "half",
      cache: "no-store",
    });
    return new Response(upstream.body, {
      status: upstream.status,
      headers: { "content-type": upstream.headers.get("content-type") ?? "application/json" },
    });
  } catch {
    return Response.json({ error: "Service unavailable" }, { status: 502 });
  }
}

export { forward as GET, forward as POST, forward as PUT, forward as PATCH, forward as DELETE };
