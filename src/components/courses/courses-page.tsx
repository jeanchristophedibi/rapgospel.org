"use client";

import Link from "next/link";
import { NavbarSection } from "@/components/sections/navbar-section";
import { FooterSection } from "@/components/sections/footer-section";
import { usePreferences } from "@/components/ui/preferences-provider";

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
      <path d="M8 6.5v11l9-5.5z" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-3.5 w-3.5">
      <rect x="3" y="11" width="18" height="11" rx="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}

export function CoursesPage() {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";
  const coursesCount = 0;

  const copy = locale === "fr"
    ? {
        title: "Cours",
        sub: "Apprenez à créer, publier et vous développer en tant qu'artiste rap gospel indépendant.",
        emptyTitle: "Catalogue en préparation",
        emptyBody: "Aucun cours n'est exposé côté front tant que l'API courses n'est pas branchée.",
        backHome: "Retour à l'accueil",
      }
    : {
        title: "Courses",
        sub: "Learn to create, release, and grow as an independent rap gospel artist.",
        emptyTitle: "Catalog coming soon",
        emptyBody: "No course catalog is exposed on the frontend until the courses API is connected.",
        backHome: "Back home",
      };

  const muted = isDark ? "text-zinc-400" : "text-stone-500";
  const mutedSm = isDark ? "text-zinc-500" : "text-stone-400";

  return (
    <main className={isDark ? "min-h-screen bg-black text-white" : "min-h-screen bg-stone-100 text-stone-950"}>
      <NavbarSection />

      <section className="px-4 py-10 sm:px-8">
        <div className="mx-auto max-w-6xl space-y-8">

          {/* Header */}
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className={`text-xs uppercase tracking-[0.2em] ${mutedSm}`}>rapgospel.org</p>
              <h1 className="mt-2 text-4xl font-black tracking-tight sm:text-5xl md:text-6xl">{copy.title}</h1>
              <p className={`mt-3 max-w-xl text-sm leading-7 ${muted}`}>{copy.sub}</p>
            </div>
            <p className={`shrink-0 text-sm ${mutedSm}`}>{coursesCount} {locale === "fr" ? "cours disponibles" : "courses available"}</p>
          </div>

          <section className={isDark ? "rounded-[2rem] border border-white/10 bg-zinc-950/85 p-6 sm:p-8" : "rounded-[2rem] border border-stone-200 bg-white p-6 sm:p-8"}>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="max-w-2xl">
                <div className={`flex h-12 w-12 items-center justify-center rounded-full border ${isDark ? "border-white/15 bg-white/10 text-white" : "border-stone-300 bg-stone-50 text-stone-950"}`}>
                  <PlayIcon />
                </div>
                <h2 className="mt-4 text-2xl font-black tracking-tight sm:text-3xl">{copy.emptyTitle}</h2>
                <p className={`mt-3 text-sm leading-7 ${muted}`}>{copy.emptyBody}</p>
              </div>
              <Link href="/" className={isDark ? "inline-flex items-center justify-center rounded-full border border-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:border-white/25 hover:bg-white/5" : "inline-flex items-center justify-center rounded-full border border-stone-300 px-5 py-3 text-sm font-semibold text-stone-950 transition hover:border-stone-500 hover:bg-stone-100"}>
                {copy.backHome}
              </Link>
            </div>
          </section>
        </div>
      </section>

      <FooterSection />
    </main>
  );
}
