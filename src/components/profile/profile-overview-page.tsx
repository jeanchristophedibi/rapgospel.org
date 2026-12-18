"use client";

import Link from "next/link";
import { ProfileShell, getProfile } from "@/components/profile/profile-shell";
import { usePreferences } from "@/components/ui/preferences-provider";

export function ProfileOverviewPage({ username }: { username: string }) {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";
  const profile = getProfile(username);

  const copy = locale === "fr"
    ? { tracks: "Sons", playlists: "Playlists", events: "Événements", viewAll: "Voir tout", noTracks: "Aucun son publié.", noEvents: "Aucun événement.", noPlaylists: "Aucune playlist." }
    : { tracks: "Tracks", playlists: "Playlists", events: "Events", viewAll: "View all", noTracks: "No tracks yet.", noEvents: "No events yet.", noPlaylists: "No playlists yet." };

  const card = isDark ? "rounded-[1.5rem] border border-white/10 bg-zinc-950/85 p-5" : "rounded-[1.5rem] border border-stone-200 bg-white p-5";
  const sectionTitle = "text-sm font-black uppercase tracking-[0.15em]";
  const muted = isDark ? "text-zinc-400" : "text-stone-500";
  const mutedSm = isDark ? "text-zinc-500" : "text-stone-400";
  const trackItem = isDark ? "flex items-center gap-3 rounded-xl border border-white/8 bg-black/20 p-3" : "flex items-center gap-3 rounded-xl border border-stone-200 bg-stone-50 p-3";

  const displayTracks: Array<{ id: string | number; slug: string; title: string; cover_url: { small: string }; user: { username: string } }> = [];
  const userEvents: Array<{ id: string | number; slug: string; title: string; cover_url: { small: string }; city?: string }> = [];

  return (
    <ProfileShell username={username}>
      <div className="space-y-6">
        {/* Stats bar */}
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
          {[
            { label: "Tracks", value: profile.tracks },
            { label: "Playlists", value: profile.playlists },
            { label: "Albums", value: profile.albums },
            { label: "Followers", value: profile.followers.toLocaleString() },
          ].map((s) => (
            <div key={s.label} className={card}>
              <p className={`text-xs ${mutedSm}`}>{s.label}</p>
              <p className="mt-1 text-2xl font-black tracking-tight">{s.value}</p>
            </div>
          ))}
        </div>

        {/* Latest Tracks */}
        <div className={card}>
          <div className="mb-4 flex items-center justify-between">
            <p className={sectionTitle}>{copy.tracks}</p>
            <Link href={`/${username}/tracks`} className={`text-xs font-semibold ${muted} hover:underline`}>{copy.viewAll}</Link>
          </div>
          {displayTracks.length === 0 ? (
            <p className={`text-sm ${muted}`}>{copy.noTracks}</p>
          ) : (
            <div className="space-y-2">
              {displayTracks.map((t, i) => (
                <Link key={t.id} href={`/tracks/${t.slug}`} className={`${trackItem} transition hover:opacity-80`}>
                  <span className={`w-5 text-center text-xs ${mutedSm}`}>{i + 1}</span>
                  <img src={t.cover_url.small} alt={t.title} className="h-9 w-9 rounded-lg object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{t.title}</p>
                    <p className={`text-xs ${mutedSm}`}>@{t.user.username}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Events */}
        <div className={card}>
          <div className="mb-4 flex items-center justify-between">
            <p className={sectionTitle}>{copy.events}</p>
          </div>
          {userEvents.length === 0 ? (
            <p className={`text-sm ${muted}`}>{copy.noEvents}</p>
          ) : (
            <div className="space-y-2">
              {userEvents.map((ev) => (
                <Link key={ev.id} href={`/events/${ev.slug}`} className={`${trackItem} transition hover:opacity-80`}>
                  <img src={ev.cover_url.small} alt={ev.title} className="h-9 w-9 rounded-lg object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{ev.title}</p>
                    <p className={`text-xs ${mutedSm}`}>{ev.city ?? "Online"}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </ProfileShell>
  );
}
