"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { SECTIONS, prefetchBudget, prefetchTarget } from "@/lib/prefetch-rules";

const WARM_LINKS = 6; // detail pages fetched ahead per page view, on top of the sections
const FRESH_MS = 4 * 60 * 1000; // Next keeps a prefetched page for 5 minutes

const fetched = new Map<string, number>();

/**
 * Makes navigation feel instant: fetches the next page with its data before the click.
 * - When the visitor points at a link (mouse over, touch start, keyboard focus).
 * - When the browser is idle: the main sections, then the first links on screen.
 * Pages stay client-side navigations, so the music keeps playing.
 */
export function RoutePrefetcher() {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const budget = prefetchBudget((navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection);
    if (budget === "none") return;

    const prefetch = (path: string | null) => {
      if (!path || path === window.location.pathname + window.location.search) return;
      const last = fetched.get(path);
      if (last && Date.now() - last < FRESH_MS) return;
      fetched.set(path, Date.now());
      router.prefetch(path, { kind: "full" });
    };
    const onIntent = (event: Event) => {
      const link = event.target instanceof Element ? event.target.closest("a") : null;
      if (link) prefetch(prefetchTarget({ href: link.href, target: link.target, download: link.hasAttribute("download") }, window.location.origin));
    };
    document.addEventListener("mouseover", onIntent, { passive: true });
    document.addEventListener("touchstart", onIntent, { passive: true });
    document.addEventListener("focusin", onIntent);

    let idleId = 0;
    let timer = 0;
    const warm = () => {
      SECTIONS.forEach(prefetch);
      let left = WARM_LINKS;
      for (const link of document.querySelectorAll<HTMLAnchorElement>("a[href]")) {
        if (left === 0) break;
        const path = prefetchTarget({ href: link.href, target: link.target, download: link.hasAttribute("download") }, window.location.origin);
        const box = link.getBoundingClientRect();
        const onScreen = box.width > 0 && box.bottom > 0 && box.top < window.innerHeight && box.right > 0 && box.left < window.innerWidth;
        if (!path || !onScreen || path.split("/").length < 3 || fetched.has(path)) continue; // detail pages only
        prefetch(path);
        left -= 1;
      }
    };
    // Never competes with the page itself: starts once everything on it has loaded and the browser is idle.
    const schedule = () => {
      timer = window.setTimeout(() => {
        if (window.requestIdleCallback) idleId = window.requestIdleCallback(warm, { timeout: 1000 });
        else warm();
      }, 1200);
    };
    if (budget === "all") {
      if (document.readyState === "complete") schedule();
      else window.addEventListener("load", schedule, { once: true });
    }

    return () => {
      document.removeEventListener("mouseover", onIntent);
      document.removeEventListener("touchstart", onIntent);
      document.removeEventListener("focusin", onIntent);
      window.removeEventListener("load", schedule);
      window.clearTimeout(timer);
      if (idleId) window.cancelIdleCallback?.(idleId);
    };
  }, [router, pathname]);

  return null;
}
