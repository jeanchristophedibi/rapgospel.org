"use client";

import { type ReactNode, useEffect } from "react";

export function ScrollRevealProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("rg-reveal-ready");

    const visibleElements = new WeakSet<Element>();
    const reveal = (element: Element) => {
      element.classList.add("is-visible");
      visibleElements.add(element);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) {
            return;
          }

          reveal(entry.target);
          observer.unobserve(entry.target);
        });
      },
      {
        rootMargin: "0px 0px -12% 0px",
        threshold: 0.14,
      },
    );

    const observeAll = () => {
      document.querySelectorAll("[data-rg-reveal]").forEach((element) => {
        if (visibleElements.has(element) || element.classList.contains("is-visible")) {
          return;
        }

        observer.observe(element);
      });
    };

    observeAll();

    const mutationObserver = new MutationObserver(() => {
      observeAll();
    });

    mutationObserver.observe(document.body, {
      childList: true,
      subtree: true,
    });

    return () => {
      mutationObserver.disconnect();
      observer.disconnect();
      root.classList.remove("rg-reveal-ready");
    };
  }, []);

  return <>{children}</>;
}
