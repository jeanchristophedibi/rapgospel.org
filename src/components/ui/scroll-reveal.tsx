"use client";

import type { CSSProperties, ReactNode } from "react";

export function ScrollReveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <div
      data-rg-reveal=""
      suppressHydrationWarning
      className={className}
      style={{ ["--rg-reveal-delay" as string]: `${delay}ms` } as CSSProperties}
    >
      {children}
    </div>
  );
}
