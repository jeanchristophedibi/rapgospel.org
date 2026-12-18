"use client";

import Link from "next/link";
import { ProfileShell } from "@/components/profile/profile-shell";
import { usePreferences } from "@/components/ui/preferences-provider";

export function ProfilePlaylistsPage({ username }: { username: string }) {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";

  const copy = locale === "fr"
    ? { title: "Playlists", tracks: "sons", empty: "Aucune playlist." }
    : { title: "Playlists", tracks: "tracks", empty: "No playlists yet." };

  const playlists: Array<{ id: string | number; slug: string; title: string; tracks_count: number; cover_url: { medium: string } }> = [];

  const card = isDark ? "rounded-[1.5rem] border border-white/10 bg-zinc-950/85 p-5" : "rounded-[1.5rem] border border-stone-200 bg-white p-5";
  const muted = isDark ? "text-zinc-400" : "text-stone-500";
  const mutedSm = isDark ? "text-zinc-500" : "text-stone-400";

  return (
    <ProfileShell username={username}>
      <div className={card}>
        <p className="mb-5 text-sm font-black uppercase tracking-[0.15em]">{copy.title} — {playlists.length}</p>
        {playlists.length === 0 ? (
          <p className={`text-sm ${muted}`}>{copy.empty}</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {playlists.map((pl) => (
              <Link key={pl.id} href={`/playlists/${pl.slug}`} className="group block">
                <div className="relative aspect-square overflow-hidden rounded-2xl">
                  <img src={pl.cover_url.medium} alt={pl.title} className="h-full w-full object-cover transition group-hover:scale-105" />
                  <div className="absolute inset-0 bg-black/30" />
                  <div className="absolute bottom-3 left-3 right-3">
                    <p className="truncate text-sm font-black text-white">{pl.title}</p>
                    <p className="text-xs text-white/70">{pl.tracks_count} {copy.tracks}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </ProfileShell>
  );
}
