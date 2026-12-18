"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { NavbarSection } from "@/components/sections/navbar-section";
import { FooterSection } from "@/components/sections/footer-section";
import { usePreferences } from "@/components/ui/preferences-provider";
import { mapPlaylistListItem, type PlaylistListItem } from "@/lib/api/playlists";
import { listenerFetch } from "@/lib/api-base-url";

export function AlbumsPage() {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";

  const [albums, setAlbums] = useState<PlaylistListItem[]>([]);

  useEffect(() => {
    const base = process.env.NEXT_PUBLIC_RAPGOSPEL_API_URL?.replace(/\/+$/, "") ?? "";
    if (!base) return;
    listenerFetch(`${base}/playlists?kind=album&per_page=12`, { headers: { Accept: "application/json" } })
      .then((r) => r.json() as Promise<Record<string, unknown>>)
      .then((p) => {
        const list = Array.isArray(p.data) ? p.data : Array.isArray((p as Record<string, unknown[]>).playlists) ? (p as Record<string, unknown[]>).playlists : [];
        setAlbums(list.map(mapPlaylistListItem));
      })
      .catch(() => {});
  }, []);

  const copy = locale === "fr"
    ? { title: "Albums", sub: "Les albums complets des artistes de la plateforme.", by: "par", tracks: "morceaux" }
    : { title: "Albums", sub: "Full-length albums from artists on the platform.", by: "by", tracks: "tracks" };

  const muted = isDark ? "text-zinc-400" : "text-stone-500";
  const mutedSm = isDark ? "text-zinc-500" : "text-stone-400";

  return (
    <main className={isDark ? "min-h-screen bg-black text-white" : "min-h-screen bg-stone-100 text-stone-950"}>
      <NavbarSection />

      <section className="px-4 py-10 sm:px-8">
        <div className="mx-auto max-w-6xl space-y-8">

          <div>
            <p className={`text-xs uppercase tracking-[0.2em] ${mutedSm}`}>rapgospel.org</p>
            <h1 className="mt-2 text-4xl font-black tracking-tight sm:text-5xl md:text-6xl">{copy.title}</h1>
            <p className={`mt-3 max-w-xl text-sm leading-7 ${muted}`}>{copy.sub}</p>
          </div>

          {/* Featured */}
          {albums.length > 0 && <Link
            href={`/albums/${albums[0].slug}`}
            className={`group block overflow-hidden rounded-3xl border transition ${isDark ? "border-white/10 hover:border-white/20" : "border-stone-200 hover:border-stone-400"}`}
          >
            <div className="grid lg:grid-cols-2">
              <div className="relative aspect-video lg:aspect-auto lg:min-h-72">
                <Image src={albums[0].cover_url.large} alt={albums[0].title} fill className="object-cover" />
              </div>
              <div className={`flex flex-col justify-center p-5 sm:p-7 md:p-10 ${isDark ? "bg-zinc-950/85" : "bg-white"}`}>
                <span className={`rounded-full border px-3 py-1 text-[10px] font-semibold uppercase tracking-widest w-fit ${isDark ? "border-white/15 text-zinc-400" : "border-stone-300 text-stone-500"}`}>
                  Album
                </span>
                <h2 className="mt-4 text-2xl font-black leading-snug tracking-tight transition group-hover:opacity-80 md:text-3xl">
                  {albums[0].title}
                </h2>
                <p className={`mt-3 text-sm ${muted}`}>{copy.by} @{albums[0].user.username}</p>
                <p className={`mt-1 text-xs ${mutedSm}`}>{albums[0].tracks_count} {copy.tracks}</p>
              </div>
            </div>
          </Link>}

          {/* Grid */}
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {albums.slice(1).map((album) => (
              <Link
                key={album.id}
                href={`/albums/${album.slug}`}
                className={`group overflow-hidden rounded-[1.75rem] border transition ${isDark ? "border-white/10 bg-zinc-950/85 hover:border-white/20" : "border-stone-200 bg-white hover:border-stone-400"}`}
              >
                <div className="relative aspect-square overflow-hidden">
                  <Image src={album.cover_url.small} alt={album.title} fill className="object-cover transition duration-300 group-hover:scale-105" />
                </div>
                <div className="p-5">
                  <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-widest ${isDark ? "border-white/10 text-zinc-500" : "border-stone-200 text-stone-400"}`}>
                    Album
                  </span>
                  <h3 className="mt-2 text-base font-bold leading-snug transition group-hover:opacity-80">{album.title}</h3>
                  <p className={`mt-1 text-xs ${mutedSm}`}>{copy.by} @{album.user.username} · {album.tracks_count} {copy.tracks}</p>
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
