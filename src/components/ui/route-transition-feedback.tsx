"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { AppLoader } from "@/components/ui/app-loader";

const NAVIGATION_SOUND_SRC = "/sounds/transition-swoosh.mp3";
const NAVIGATION_SOUND_VOLUME = 0.1;

export function RouteTransitionFeedback() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isVisible, setIsVisible] = useState(false);
  const pendingNavigationRef = useRef(false);
  const hideTimeoutRef = useRef<number | null>(null);
  const fallbackTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    const clearTimers = () => {
      if (hideTimeoutRef.current !== null) {
        window.clearTimeout(hideTimeoutRef.current);
        hideTimeoutRef.current = null;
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
      setIsVisible(true);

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
      }, 1400);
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

    if (fallbackTimeoutRef.current !== null) {
      window.clearTimeout(fallbackTimeoutRef.current);
      fallbackTimeoutRef.current = null;
    }

    hideTimeoutRef.current = window.setTimeout(() => {
      pendingNavigationRef.current = false;
      setIsVisible(false);
      hideTimeoutRef.current = null;
    }, 220);
  }, [pathname, searchParams]);

  return isVisible ? <AppLoader /> : null;
}
