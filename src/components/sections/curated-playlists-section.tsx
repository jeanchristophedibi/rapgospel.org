"use client";

import Link from "next/link";
import type { Playlist } from "@/data/home-data";
import { ImageWithFallback } from "@/components/ui/image-with-fallback";
import { usePreferences } from "@/components/ui/preferences-provider";

export function CuratedPlaylistsSection({ data, title, subtitle }: { data: Playlist[]; title: string; subtitle: string }) {
  const { locale } = usePreferences();
  const copy = locale === "fr"
    ? {
        cta: "Voir tout",
        tracks: "Titres",
        by: "Par",
      }
    : {
        cta: "See All",
        tracks: "Tracks",
        by: "By",
      };

  return (
    <section className="py-16 md:py-24 bg-background">
      <div className="max-w-7xl mx-auto">
        <div className="px-4 sm:px-8 flex justify-between items-center mb-12">
          <div className="space-y-2">
            <h2 className="text-4xl md:text-6xl font-black tracking-tighter text-foreground">{title}</h2>
            <p className="text-lg text-muted-foreground">{subtitle}</p>
          </div>
          <Link href="/playlists" className="border border-border rounded-md px-5 py-2.5 text-sm">{copy.cta}</Link>
        </div>

        <div className="overflow-x-auto px-4 sm:px-8">
          <div className="flex space-x-6">
            {data.map((playlist, index) => (
              <Link key={`${playlist.id}-${playlist.slug}`} href={`/playlists/${playlist.slug}`} className="group block flex-shrink-0 w-[300px] md:w-[400px]">
                <article
                  className="overflow-hidden rounded-[1.75rem] border border-white/10 bg-zinc-950/90 transition-all duration-300 hover:-translate-y-1 hover:border-white/20"
                  style={{ transitionDelay: `${index * 25}ms` }}
                >
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <ImageWithFallback
                      src={playlist.cover_url.cropped_image || playlist.cover_url.medium}
                      alt={playlist.title}
                      width={720}
                      height={540}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/35 to-transparent" />
                    <div className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/45 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-white">
                      {playlist.tracks_count} {copy.tracks}
                    </div>
                    <div className="absolute inset-x-0 bottom-0 p-5">
                      <h3 className="text-2xl font-black tracking-tight text-white">{playlist.title}</h3>
                    </div>
                  </div>

                  <div className="p-5">
                    <div className="flex items-center gap-3">
                      <ImageWithFallback src={playlist.user.avatar_url.small} alt={playlist.user.username} width={40} height={40} className="h-10 w-10 rounded-full object-cover" />
                      <div>
                        <p className="text-xs uppercase tracking-[0.18em] text-zinc-500">{copy.by}</p>
                        <p className="text-sm font-semibold text-white">{playlist.user.username}</p>
                      </div>
                    </div>
                  </div>
                </article>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
