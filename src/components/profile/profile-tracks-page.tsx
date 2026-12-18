"use client";

import Link from "next/link";
import { ProfileShell } from "@/components/profile/profile-shell";
import { usePreferences } from "@/components/ui/preferences-provider";

export function ProfileTracksPage({ username }: { username: string }) {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";

  const copy = locale === "fr"
    ? { title: "Sons", empty: "Aucun son publié." }
    : { title: "Tracks", empty: "No tracks yet." };

  const card = isDark ? "rounded-[1.5rem] border border-white/10 bg-zinc-950/85 p-5" : "rounded-[1.5rem] border border-stone-200 bg-white p-5";
  const muted = isDark ? "text-zinc-400" : "text-stone-500";
  const mutedSm = isDark ? "text-zinc-500" : "text-stone-400";
  const item = isDark ? "flex items-center gap-3 rounded-xl border border-white/8 bg-black/20 p-3 transition hover:opacity-80" : "flex items-center gap-3 rounded-xl border border-stone-200 bg-stone-50 p-3 transition hover:opacity-80";

  const tracks: Array<{ id: string | number; slug: string; title: string; cover_url: { small: string }; user: { username: string } }> = [];

  return (
    <ProfileShell username={username}>
      <div className={card}>
        <p className="mb-5 text-sm font-black uppercase tracking-[0.15em]">{copy.title} — {tracks.length}</p>
        {tracks.length === 0 ? (
          <p className={`text-sm ${muted}`}>{copy.empty}</p>
        ) : (
          <div className="space-y-2">
            {tracks.map((t, i) => (
              <Link key={t.id} href={`/tracks/${t.slug}`} className={item}>
                <span className={`w-5 text-center text-xs ${mutedSm}`}>{i + 1}</span>
                <img src={t.cover_url.small} alt={t.title} className="h-10 w-10 rounded-xl object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{t.title}</p>
                  <p className={`text-xs ${mutedSm}`}>@{t.user.username}</p>
                </div>
                <svg viewBox="0 0 24 24" fill="currentColor" className={`h-4 w-4 ${mutedSm}`}>
                  <polygon points="5 3 19 12 5 21 5 3" />
                </svg>
              </Link>
            ))}
          </div>
        )}
      </div>
    </ProfileShell>
  );
}
