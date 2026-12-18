"use client";

import Link from "next/link";
import { ProfileShell } from "@/components/profile/profile-shell";
import { usePreferences } from "@/components/ui/preferences-provider";

export function ProfileAlbumsPage({ username }: { username: string }) {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";

  const copy = locale === "fr"
    ? { title: "Albums", tracks: "titres", empty: "Aucun album." }
    : { title: "Albums", tracks: "tracks", empty: "No albums yet." };

  const albums: Array<{ id: string | number; slug: string; title: string; tracks_count: number; cover_url: { medium: string } }> = [];

  const card = isDark ? "rounded-[1.5rem] border border-white/10 bg-zinc-950/85 p-5" : "rounded-[1.5rem] border border-stone-200 bg-white p-5";
  const muted = isDark ? "text-zinc-400" : "text-stone-500";
  const mutedSm = isDark ? "text-zinc-500" : "text-stone-400";

  return (
    <ProfileShell username={username}>
      <div className={card}>
        <p className="mb-5 text-sm font-black uppercase tracking-[0.15em]">{copy.title} — {albums.length}</p>
        {albums.length === 0 ? (
          <p className={`text-sm ${muted}`}>{copy.empty}</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {albums.map((al) => (
              <Link key={al.id} href={`/albums/${al.slug}`} className="group block">
                <div className="relative aspect-square overflow-hidden rounded-2xl">
                  <img src={al.cover_url.medium} alt={al.title} className="h-full w-full object-cover transition group-hover:scale-105" />
                  <div className="absolute inset-0 bg-black/25" />
                </div>
                <div className="mt-2 px-0.5">
                  <p className="truncate text-sm font-bold">{al.title}</p>
                  <p className={`text-xs ${mutedSm}`}>{al.tracks_count} {copy.tracks}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </ProfileShell>
  );
}
