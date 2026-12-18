"use client";

import { useEffect, useRef } from "react";

// Count-up of [data-count] numbers when they enter the viewport.
export function Motion() {
  const bar = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = bar.current?.closest(".lp");
    if (!root) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        const el = e.target as HTMLElement;
        const to = Number(el.dataset.count);
        if (reduce || !to) return;
        const t0 = performance.now();
        const step = (t: number) => {
          const k = Math.min(1, (t - t0) / 900);
          el.textContent = String(Math.round(to * (1 - Math.pow(1 - k, 3))));
          if (k < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    }, { threshold: 0.6 });
    root.querySelectorAll("[data-count]").forEach((el) => io.observe(el));

    return () => {
      io.disconnect();
    };
  }, []);

  return <span ref={bar} hidden />;
}
