"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { NavbarSection } from "@/components/sections/navbar-section";
import { usePreferences } from "@/components/ui/preferences-provider";

type SearchType = "all" | "tracks" | "artists" | "playlists" | "articles" | "events" | "releases";

type SearchItem = {
  id: string;
  type: Exclude<SearchType, "all">;
  title: string;
  subtitle: string;
  href: string;
  image: string;
  meta: string;
};

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

const searchItems: SearchItem[] = [];

export function SearchPage() {
  const { locale, theme } = usePreferences();
  const isDark = theme === "dark";
  const [query, setQuery] = useState("");
  const [activeType, setActiveType] = useState<SearchType>("all");

  const copy =
    locale === "fr"
      ? {
          title: "Recherche",
          subtitle: "Retrouvez titres, artistes, playlists, articles et événements depuis un seul champ.",
          placeholder: "Rechercher un titre, un artiste, une playlist...",
          emptyTitle: "Aucun résultat",
          emptyText: "Essayez un autre mot-clé ou changez le filtre.",
          filters: {
            all: "Tout",
            tracks: "Titres",
            artists: "Artistes",
            playlists: "Playlists",
            articles: "Articles",
            events: "Événements",
            releases: "Sorties",
          },
        }
      : {
          title: "Search",
          subtitle: "Find tracks, artists, playlists, articles, and events from one place.",
          placeholder: "Search for a track, artist, playlist...",
          emptyTitle: "No results found",
          emptyText: "Try another keyword or switch the filter.",
          filters: {
            all: "All",
            tracks: "Tracks",
            artists: "Artists",
            playlists: "Playlists",
            articles: "Articles",
            events: "Events",
            releases: "Releases",
          },
        };

  const filteredItems = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return searchItems.filter((item) => {
      const matchesType = activeType === "all" || item.type === activeType;
      const matchesQuery =
        normalizedQuery.length === 0 ||
        item.title.toLowerCase().includes(normalizedQuery) ||
        item.subtitle.toLowerCase().includes(normalizedQuery) ||
        item.meta.toLowerCase().includes(normalizedQuery);

      return matchesType && matchesQuery;
    });
  }, [activeType, query]);

  return (
    <main className={isDark ? "min-h-screen bg-black text-white" : "min-h-screen bg-stone-100 text-stone-950"}>
      <NavbarSection />

      <section className="px-4 py-8 sm:px-8 sm:py-14">
        <div className="mx-auto max-w-6xl">
          <div className="max-w-3xl">
            <h1 className="text-3xl font-black tracking-tight sm:text-5xl">{copy.title}</h1>
            <p className={isDark ? "mt-4 text-base text-zinc-400 sm:text-lg" : "mt-4 text-base text-stone-600 sm:text-lg"}>
              {copy.subtitle}
            </p>
          </div>

          <div className={isDark ? "mt-8 rounded-[2rem] border border-white/10 bg-zinc-950/90 p-4 shadow-2xl shadow-black/30" : "mt-8 rounded-[2rem] border border-stone-300 bg-white p-4 shadow-2xl shadow-stone-300/30"}>
            <div className="flex items-center gap-3 rounded-2xl px-3">
              <span className={isDark ? "text-zinc-400" : "text-stone-500"}>
                <SearchIcon />
              </span>
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={copy.placeholder}
                className={isDark ? "h-14 w-full bg-transparent text-base text-white outline-none placeholder:text-zinc-500" : "h-14 w-full bg-transparent text-base text-stone-950 outline-none placeholder:text-stone-400"}
              />
            </div>

            <div className="-mx-1 mt-4 flex gap-2 overflow-x-auto px-1 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
              {(Object.keys(copy.filters) as SearchType[]).map((type) => {
                const active = activeType === type;

                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setActiveType(type)}
                    className={`shrink-0 ${
                      active
                        ? "rounded-full bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition"
                        : isDark
                          ? "rounded-full border border-white/10 bg-black px-4 py-2 text-sm text-zinc-300 transition hover:border-white/20 hover:text-white"
                          : "rounded-full border border-stone-300 bg-stone-50 px-4 py-2 text-sm text-stone-700 transition hover:border-stone-400 hover:text-stone-950"
                    }`}
                  >
                    {copy.filters[type]}
                  </button>
                );
              })}
            </div>
          </div>

          {filteredItems.length > 0 ? (
            <div className="mt-8 grid gap-3 sm:gap-4">
              {filteredItems.map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  className={isDark ? "group rounded-2xl border border-white/10 bg-zinc-950/80 p-3 transition hover:border-white/20 hover:bg-zinc-900 sm:p-4" : "group rounded-2xl border border-stone-300 bg-white p-3 transition hover:border-stone-400 hover:bg-stone-50 sm:p-4"}
                >
                  <div className="flex items-start gap-3 sm:gap-4">
                    <Image
                      src={item.image}
                      alt={item.title}
                      width={64}
                      height={64}
                      className="h-14 w-14 rounded-xl object-cover sm:h-16 sm:w-16"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-col gap-2">
                        <p className="truncate text-sm font-semibold sm:text-base">{item.title}</p>
                        <span className={isDark ? "inline-flex w-fit rounded-full border border-white/10 px-2 py-1 text-[10px] uppercase tracking-[0.18em] text-zinc-400" : "inline-flex w-fit rounded-full border border-stone-300 px-2 py-1 text-[10px] uppercase tracking-[0.18em] text-stone-500"}>
                          {item.meta}
                        </span>
                      </div>
                      <p className={isDark ? "mt-1 truncate text-sm text-zinc-400" : "mt-1 truncate text-sm text-stone-600"}>{item.subtitle}</p>
                    </div>
                  </div>
                  <div className="mt-3 flex justify-start sm:justify-end">
                    <span className={isDark ? "text-xs font-semibold text-zinc-500" : "text-xs font-semibold text-stone-500"}>
                      Open
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className={isDark ? "mt-8 rounded-[2rem] border border-dashed border-white/10 bg-zinc-950/70 px-6 py-16 text-center" : "mt-8 rounded-[2rem] border border-dashed border-stone-300 bg-white px-6 py-16 text-center"}>
              <h2 className="text-2xl font-bold">{copy.emptyTitle}</h2>
              <p className={isDark ? "mt-3 text-zinc-400" : "mt-3 text-stone-600"}>{copy.emptyText}</p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
