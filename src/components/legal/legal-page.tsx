"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { NavbarSection } from "@/components/sections/navbar-section";
import { FooterSection } from "@/components/sections/footer-section";
import { usePreferences } from "@/components/ui/preferences-provider";

type Section = { heading: string; content: string | string[]; /** Shown under the text. */ action?: ReactNode };

type Props = {
  title: string;
  lastUpdated: string;
  intro?: string;
  sections: Section[];
};

export function LegalPage({ title, lastUpdated, intro, sections }: Props) {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";

  const card = isDark
    ? "rounded-2xl border border-white/10 bg-zinc-950/85 p-6"
    : "rounded-2xl border border-stone-200 bg-white p-6";

  const muted = isDark ? "text-zinc-400" : "text-stone-500";
  const mutedSm = isDark ? "text-zinc-500" : "text-stone-400";

  return (
    <main className={isDark ? "min-h-screen bg-black text-white" : "min-h-screen bg-stone-100 text-stone-950"}>
      <NavbarSection />

      <section className="px-4 py-10 sm:px-8">
        <div className="mx-auto max-w-3xl">

          <Link
            href="/"
            className={`inline-flex items-center gap-1.5 text-sm transition ${isDark ? "text-zinc-400 hover:text-white" : "text-stone-500 hover:text-stone-950"}`}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-3.5 w-3.5">
              <path d="m15 18-6-6 6-6" />
            </svg>
            {locale === "fr" ? "Accueil" : "Home"}
          </Link>

          {/* Header */}
          <div className={`mt-8 rounded-3xl border p-6 sm:p-8 md:p-10 ${isDark ? "border-white/10 bg-zinc-950/85" : "border-stone-200 bg-white"}`}>
            <p className={`text-xs uppercase tracking-[0.2em] ${mutedSm}`}>Legal</p>
            <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl md:text-5xl">{title}</h1>
            <p className={`mt-3 text-sm ${mutedSm}`}>
              {locale === "fr" ? "Dernière mise à jour" : "Last updated"}: {lastUpdated}
            </p>
            {intro && (
              <p className={`mt-5 text-sm leading-7 ${muted}`}>{intro}</p>
            )}
          </div>

          {/* Sections */}
          <div className="mt-4 space-y-3">
            {sections.map((section, i) => (
              <div key={i} className={card}>
                <h2 className="text-base font-bold">{section.heading}</h2>
                {Array.isArray(section.content) ? (
                  <ul className={`mt-3 space-y-2 text-sm leading-7 ${muted}`}>
                    {section.content.map((item, j) => (
                      <li key={j} className="flex gap-2.5">
                        <span className={`mt-2.5 h-1 w-1 shrink-0 rounded-full ${isDark ? "bg-zinc-500" : "bg-stone-400"}`} />
                        {item}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className={`mt-3 text-sm leading-7 ${muted}`}>{section.content}</p>
                )}
                {section.action}
              </div>
            ))}
          </div>
        </div>
      </section>

      <FooterSection />
    </main>
  );
}
