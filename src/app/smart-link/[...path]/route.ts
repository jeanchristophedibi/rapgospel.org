import { getApiBaseUrl, listenerFetch } from "@/lib/api-base-url";
import { clientIp } from "@/lib/request-guard";

// Shows the API's smart link page (and its click redirects) under this site's own address.
// The API counts views and clicks, so it is told who the visitor is.
async function serve(request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const base = getApiBaseUrl();
  if (!base || path.some((segment) => segment === "." || segment === ".." || /[\\/]/.test(segment))) {
    return new Response(null, { status: 404 });
  }

  const headers = new Headers({ "x-rg-client-ip": clientIp(request) }); // trusted by the API only with the shared key
  for (const name of ["user-agent", "referer", "cf-ipcountry", "accept"]) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }

  try {
    const url = `${new URL(base).origin}/smart-link/${path.map(encodeURIComponent).join("/")}`;
    const page = await listenerFetch(url, { method: request.method, headers, cache: "no-store", redirect: "manual" });
    const out = new Headers({ "cache-control": "private, no-store" });
    for (const name of ["content-type", "location"]) {
      const value = page.headers.get(name);
      if (value) out.set(name, value);
    }
    return new Response(page.body, { status: page.status, headers: out });
  } catch {
    return new Response("Page indisponible, réessaie dans un instant.", { status: 502, headers: { "content-type": "text/plain; charset=utf-8" } });
  }
}

export { serve as GET, serve as HEAD };
