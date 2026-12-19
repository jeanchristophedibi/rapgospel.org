"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { AppLoader } from "@/components/ui/app-loader";

const NAVIGATION_SOUND_SRC = "/sounds/transition-swoosh.mp3";
const NAVIGATION_SOUND_VOLUME = 0.1;
const SHOW_AFTER_MS = 400;

export function RouteTransitionFeedback() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isVisible, setIsVisible] = useState(false);
  const pendingNavigationRef = useRef(false);
  const showTimeoutRef = useRef<number | null>(null);
  const fallbackTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    const clearTimers = () => {
      if (showTimeoutRef.current !== null) {
        window.clearTimeout(showTimeoutRef.current);
        showTimeoutRef.current = null;
      }
      if (fallbackTimeoutRef.current !== null) {
        window.clearTimeout(fallbackTimeoutRef.current);
        fallbackTimeoutRef.current = null;
      }
    };

    const handleClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target;
      if (!(target instanceof Element)) {
        return;
      }

      const anchor = target.closest("a");
      if (!(anchor instanceof HTMLAnchorElement)) {
        return;
      }

      if (anchor.target === "_blank" || anchor.hasAttribute("download")) {
        return;
      }

      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) {
        return;
      }

      let nextUrl: URL;
      try {
        nextUrl = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }

      const currentUrl = new URL(window.location.href);
      if (
        nextUrl.origin !== currentUrl.origin ||
        (nextUrl.pathname === currentUrl.pathname &&
          nextUrl.search === currentUrl.search &&
          nextUrl.hash === currentUrl.hash)
      ) {
        return;
      }

      clearTimers();
      pendingNavigationRef.current = true;
      // Most pages are already fetched when the click lands: only a slow one gets the loader.
      showTimeoutRef.current = window.setTimeout(() => setIsVisible(true), SHOW_AFTER_MS);

      try {
        const audio = new Audio(NAVIGATION_SOUND_SRC);
        audio.preload = "auto";
        audio.volume = NAVIGATION_SOUND_VOLUME;
        audio.playbackRate = 2;
        void audio.play().catch(() => {
          // Ignore autoplay or media decoding restrictions for this optional UI sound.
        });
      } catch {
        // Ignore optional audio failures.
      }

      fallbackTimeoutRef.current = window.setTimeout(() => {
        pendingNavigationRef.current = false;
        setIsVisible(false);
      }, 5000); // a click that never navigates must not leave the loader up
    };

    document.addEventListener("click", handleClick, true);

    return () => {
      document.removeEventListener("click", handleClick, true);
      clearTimers();
    };
  }, []);

  useEffect(() => {
    if (!pendingNavigationRef.current) {
      return;
    }

    // The new page is on screen: nothing to wait for.
    for (const ref of [showTimeoutRef, fallbackTimeoutRef]) {
      if (ref.current !== null) window.clearTimeout(ref.current);
      ref.current = null;
    }
    pendingNavigationRef.current = false;
    setIsVisible(false);
  }, [pathname, searchParams]);

  return isVisible ? <AppLoader /> : null;
}
