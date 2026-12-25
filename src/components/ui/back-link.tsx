"use client";

import Link from "next/link";

function ArrowLeftIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <path strokeLinecap="round" strokeLinejoin="round" d="m15 18-6-6 6-6" />
    </svg>
  );
}

export function BackLink({
  href,
  label,
  isDark,
  className = "",
}: {
  href: string;
  label: string;
  isDark: boolean;
  className?: string;
}) {
  return (
    <Link
      href={href}
      transitionTypes={["nav-back"]}
      className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition ${
        isDark
          ? "border-white/10 bg-white/5 text-zinc-300 hover:border-white/20 hover:bg-white/10 hover:text-white"
          : "border-stone-300 bg-white text-stone-600 hover:border-stone-400 hover:bg-stone-50 hover:text-stone-950"
      } ${className}`}
    >
      <ArrowLeftIcon />
      {label}
    </Link>
  );
}
