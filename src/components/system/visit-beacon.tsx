"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { keep, readKept } from "@/lib/kept";

// Same-origin: the proxy adds the visitor's address for the API, which keeps only a daily hash of it (no cookie here).
const HIT = "/api/backend/visits";
const TIME = "/api/backend/visits/time";

function send(url: string, data: Record<string, unknown>) {
  const body = new Blob([JSON.stringify(data)], { type: "text/plain" });
  if (!navigator.sendBeacon?.(url, body)) fetch(url, { method: "POST", body, keepalive: true, credentials: "same-origin" }).catch(() => {});
}

/** One page view per route, then the seconds it stayed in front of the visitor. Counted in the back office, page « Audience ». */
export function VisitBeacon() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || pathname.startsWith("/embed")) return;
    const id = crypto.randomUUID();
    const previous = readKept("rg-last-page", "sessionStorage");
    keep("rg-last-page", location.href, "sessionStorage");
    send(HIT, {
      id,
      path: pathname,
      query: location.search,
      // The site's own pages after the first one: the API then sees an internal page, not a new source.
      ref: previous ?? document.referrer,
      tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
      lang: navigator.language,
    });

    let shown = document.visibilityState === "visible" ? Date.now() : 0;
    let seconds = 0;
    const flush = () => {
      if (shown) seconds += (Date.now() - shown) / 1000;
      shown = 0;
      if (seconds >= 1) send(TIME, { id, s: Math.round(seconds) });
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") flush();
      else shown = Date.now();
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", flush);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, [pathname]);

  return null;
}
