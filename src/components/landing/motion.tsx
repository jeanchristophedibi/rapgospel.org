"use client";

import { useEffect, useRef } from "react";

// Story-style progress bar (one segment per section) + count-up of [data-count] numbers when they enter the viewport.
export function Motion() {
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = bar.current?.closest(".lp");
    if (!root || !bar.current) return;
    const sections = Array.from(root.querySelectorAll<HTMLElement>("main > section"));
    bar.current.replaceChildren(...sections.map(() => document.createElement("i")));
    const segs = Array.from(bar.current.children) as HTMLElement[];

    let raf = 0;
    const update = () => {
      raf = 0;
      const mid = window.innerHeight * 0.5;
      sections.forEach((s, i) => {
        const r = s.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, (mid - r.top) / r.height));
        segs[i].style.setProperty("--p", String(p));
      });
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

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
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      io.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return <div className="story-bar" ref={bar} aria-hidden="true" />;
}
