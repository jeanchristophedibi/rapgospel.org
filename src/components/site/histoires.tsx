"use client";

import { useRef, type ReactNode } from "react";

/** Les histoires d'artistes : une carte à la fois, deux flèches pour passer de l'une à l'autre. */
export function Histoires({ children, nom, avant, apres }: { children: ReactNode; nom: string; avant: string; apres: string }) {
  const boite = useRef<HTMLDivElement>(null);
  const va = (sens: number) => {
    const b = boite.current;
    if (!b?.firstElementChild) return;
    const w = (b.firstElementChild as HTMLElement).offsetWidth + 18, n = b.children.length, i = Math.round(b.scrollLeft / w);
    b.scrollTo({ left: ((i + sens + n) % n) * w, behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" });
  };
  return (
    <>
      <div className="hist" id="hist" tabIndex={0} aria-label={nom} ref={boite}>{children}</div>
      <div className="fl"><button type="button" aria-label={avant} onClick={() => va(-1)} /><button type="button" aria-label={apres} onClick={() => va(1)} /></div>
    </>
  );
}
