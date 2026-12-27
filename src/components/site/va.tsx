"use client";

import type { ReactNode } from "react";

/** Un bouton qui fait défiler jusqu'à une partie de la page. */
export function Va({ vers, className = "btn", children }: { vers: string; className?: string; children: ReactNode }) {
  return (
    <button type="button" className={className} onClick={() => document.getElementById(vers)?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" })}>
      {children}
    </button>
  );
}
