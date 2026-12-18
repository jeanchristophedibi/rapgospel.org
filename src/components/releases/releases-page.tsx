"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { NavbarSection } from "@/components/sections/navbar-section";
import { FooterSection } from "@/components/sections/footer-section";
import { usePreferences } from "@/components/ui/preferences-provider";
import { mapPlaylistListItem, type PlaylistListItem } from "@/lib/api/playlists";
import { listenerFetch } from "@/lib/api-base-url";

const TYPES = ["All", "Single", "EP", "Album"];

export function ReleasesPage() {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";

  const [releases, setReleases] = useState<PlaylistListItem[]>([]);

  useEffect(() => {
    const base = process.env.NEXT_PUBLIC_RAPGOSPEL_API_URL?.replace(/\/+$/, "") ?? "";
    if (!base) return;
    listenerFetch(`${base}/releases?per_page=16`, { headers: { Accept: "application/json" } })
      .then((r) => r.json() as Promise<Record<string, unknown>>)
      .then((p) => {
        const list = Array.isArray(p.data) ? p.data : Array.isArray((p as Record<string, unknown[]>).releases) ? (p as Record<string, unknown[]>).releases : [];
        setReleases(list.map(mapPlaylistListItem));
      })
      .catch(() => {});
  }, []);

  const copy = locale === "fr"
    ? { title: "Sorties", sub: "Singles, EPs et albums des artistes de la plateforme.", by: "par" }
    : { title: "Releases", sub: "Singles, EPs, and albums from artists on the platform.", by: "by" };

  const muted = isDark ? "text-zinc-400" : "text-stone-500";
  const mutedSm = isDark ? "text-zinc-500" : "text-stone-400";

  return (
    <main className={isDark ? "min-h-screen bg-black text-white" : "min-h-screen bg-stone-100 text-stone-950"}>
      <NavbarSection />

      <section className="px-4 py-10 sm:px-8">
        <div className="mx-auto max-w-6xl space-y-8">

          {/* Header */}
          <div>
            <p className={`text-xs uppercase tracking-[0.2em] ${mutedSm}`}>rapgospel.org</p>
            <h1 className="mt-2 text-4xl font-black tracking-tight sm:text-5xl md:text-6xl">{copy.title}</h1>
            <p className={`mt-3 max-w-xl text-sm leading-7 ${muted}`}>{copy.sub}</p>
          </div>

          {/* Type filter */}
          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
            {TYPES.map((t) => (
              <button
                key={t}
                type="button"
                className={t === "All"
                  ? (isDark ? "shrink-0 rounded-full border border-white/30 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.15em] text-white" : "shrink-0 rounded-full border border-stone-500 bg-stone-950 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.15em] text-white")
                  : (isDark ? "shrink-0 rounded-full border border-white/10 px-4 py-1.5 text-xs uppercase tracking-[0.15em] text-zinc-400 transition hover:border-white/25 hover:text-white" : "shrink-0 rounded-full border border-stone-200 px-4 py-1.5 text-xs uppercase tracking-[0.15em] text-stone-500 transition hover:border-stone-400 hover:text-stone-950")}
              >
                {t}
              </button>
            ))}
          </div>

          {/* Grid */}
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {releases.map((release) => (
              <Link
                key={release.id}
                href={`/releases/${release.slug}`}
                className={`group overflow-hidden rounded-[1.75rem] border transition ${isDark ? "border-white/10 bg-zinc-950/85 hover:border-white/20" : "border-stone-200 bg-white hover:border-stone-400"}`}
              >
                <div className="relative aspect-square overflow-hidden">
                  <Image src={release.cover_url.small} alt={release.title} fill className="object-cover transition duration-300 group-hover:scale-105" />
                </div>
                <div className="p-4">
                  <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-widest ${isDark ? "border-white/10 text-zinc-500" : "border-stone-200 text-stone-400"}`}>
                    {release.kind ?? "Release"}
                  </span>
                  <h3 className="mt-2 text-sm font-bold leading-snug transition group-hover:opacity-80">{release.title}</h3>
                  <p className={`mt-1 text-xs ${mutedSm}`}>{copy.by} @{release.user.username}</p>
                </div>
              </Link>
            ))}
          </div>

        </div>
      </section>

      <FooterSection />
    </main>
  );
}
