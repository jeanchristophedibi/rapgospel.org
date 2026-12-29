"use client";

import Link from "next/link";
import { NavbarSection } from "@/components/sections/navbar-section";
import { FooterSection } from "@/components/sections/footer-section";
import { usePreferences } from "@/components/ui/preferences-provider";

const BASE = "https://hub.rapgospel.org/api/v1";

const endpoints = [
  { path: "/tracks", fr: "Les titres publiés, page par page, avec une recherche et un filtre par genre.", en: "Published tracks, page by page, with a search and a genre filter." },
  { path: "/tracks/:slug", fr: "Un titre.", en: "One track." },
  { path: "/artists", fr: "Les artistes, page par page, avec une recherche.", en: "Artists, page by page, with a search." },
  { path: "/artists/:username", fr: "La page d’un artiste, avec ses titres et ses sorties.", en: "An artist’s page, with their tracks and releases." },
  { path: "/playlists", fr: "Les playlists publiques.", en: "Public playlists." },
  { path: "/releases", fr: "Les albums, EP et démos.", en: "Albums, EPs and demos." },
  { path: "/artists/:username/projects/:slug", fr: "Un smart link publié.", en: "A published smart link." },
];

export function ApiDocsPage() {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";

  const card = isDark
    ? "rounded-[1.75rem] border border-white/10 bg-zinc-950/85 p-6 md:p-8"
    : "rounded-[1.75rem] border border-stone-200 bg-white p-6 md:p-8";

  const muted = isDark ? "text-zinc-400" : "text-stone-500";
  const mutedSm = isDark ? "text-zinc-500" : "text-stone-400";
  const codeBg = isDark ? "rounded-lg border border-white/10 bg-black/50 px-3 py-1 font-mono text-xs text-zinc-300" : "rounded-lg border border-stone-200 bg-stone-100 px-3 py-1 font-mono text-xs text-stone-700";

  return (
    <main className={isDark ? "min-h-screen bg-black text-white" : "min-h-screen bg-stone-100 text-stone-950"}>
      <NavbarSection />

      <section className="px-4 py-10 sm:px-8">
        <div className="mx-auto max-w-5xl space-y-6">

          {/* Header */}
          <div className={card}>
            <p className={`text-xs uppercase tracking-[0.2em] ${mutedSm}`}>{locale === "fr" ? "Développeurs" : "Developers"}</p>
            <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl md:text-6xl">API</h1>
            <p className={`mt-4 max-w-2xl text-sm leading-7 ${muted}`}>
              {locale === "fr"
                ? "L’API de Rap Gospel n’est pas ouverte au public : sans une clé donnée par l’équipe, elle refuse les demandes. Tu as un projet ? Écris-nous."
                : "The Rap Gospel API is not open to the public: without a key from the team, it refuses requests. Have a project in mind? Write to us."}
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link
                href="/contact"
                className={isDark
                  ? "w-full rounded-xl bg-white px-5 py-3 text-center text-sm font-semibold text-black transition hover:bg-zinc-200 active:scale-95 sm:w-auto"
                  : "w-full rounded-xl bg-stone-950 px-5 py-3 text-center text-sm font-semibold text-white transition hover:bg-stone-800 active:scale-95 sm:w-auto"}
              >
                {locale === "fr" ? "Écrire à l’équipe" : "Write to the team"}
              </Link>
            </div>
          </div>

          {/* Base URL */}
          <div className={card}>
            <p className={`text-xs uppercase tracking-[0.2em] ${mutedSm}`}>{locale === "fr" ? "Adresse de base" : "Base URL"}</p>
            <code className={`mt-4 block break-all ${codeBg} py-3`}>{BASE}</code>
            <p className={`mt-3 text-sm ${muted}`}>
              {locale === "fr"
                ? "Les réponses sont en JSON."
                : "Answers are in JSON."}
            </p>
          </div>

          {/* Endpoints */}
          <div className={card}>
            <p className={`text-xs uppercase tracking-[0.2em] ${mutedSm}`}>{locale === "fr" ? "Adresses de lecture" : "Endpoints"}</p>
            <h2 className="mt-3 text-2xl font-black tracking-tight">{locale === "fr" ? "Référence rapide" : "Quick reference"}</h2>
            <div className="mt-6 space-y-2">
              {endpoints.map((ep) => (
                <div key={ep.path} className={`flex flex-col gap-2 rounded-2xl border p-4 sm:flex-row sm:items-center sm:gap-4 ${isDark ? "border-white/10 bg-black/35" : "border-stone-200 bg-stone-50"}`}>
                  <span className={`self-start rounded-lg border px-2.5 py-1 text-[10px] font-black uppercase tracking-wider sm:self-auto ${isDark ? "border-white/15 bg-white/8 text-zinc-300" : "border-stone-300 bg-stone-100 text-stone-700"}`}>GET</span>
                  <code className={`break-all font-mono sm:shrink-0 text-xs ${isDark ? "text-zinc-300" : "text-stone-700"}`}>{ep.path}</code>
                  <p className={`text-xs ${muted}`}>{locale === "fr" ? ep.fr : ep.en}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <FooterSection />
    </main>
  );
}
