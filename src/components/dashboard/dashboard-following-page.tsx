"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { BackLink } from "@/components/ui/back-link";
import { ImageWithFallback } from "@/components/ui/image-with-fallback";
import { usePreferences } from "@/components/ui/preferences-provider";
import { fetchDashboardFollowingArtists } from "@/lib/api/social-dashboard";
import type { ArtistListItem } from "@/lib/api/artists";
import type { SessionUser } from "@/lib/auth-constants";

export function DashboardFollowingPage({ user }: { user: SessionUser }) {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";
  const [items, setItems] = useState<ArtistListItem[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const copy = locale === "fr"
    ? {
        back: "Tableau de bord",
        label: "Bibliotheque",
        title: "Abonnements",
        loading: "Chargement...",
        empty: "Aucun artiste suivi pour le moment.",
        subtitle: "Retrouvez rapidement les profils que vous suivez.",
        total: "Artistes suivis",
        access: "Acces rapide",
      }
    : {
        back: "Dashboard",
        label: "Library",
        title: "Following",
        loading: "Loading...",
        empty: "No followed artists yet.",
        subtitle: "Quick access to the artist profiles you follow.",
        total: "Following",
        access: "Quick access",
      };

  useEffect(() => {
    fetchDashboardFollowingArtists()
      .then(setItems)
      .catch((error) => setErrorMessage(error instanceof Error ? error.message : "Unable to load following artists."));
  }, []);

  const card = isDark ? "rounded-[1.75rem] border border-white/10 bg-zinc-950/85 p-5 sm:p-6 md:p-8" : "rounded-[1.75rem] border border-stone-200 bg-white p-5 sm:p-6 md:p-8";
  const innerCard = isDark ? "rounded-[1.25rem] border border-white/10 bg-black/35 p-4" : "rounded-[1.25rem] border border-stone-200 bg-stone-50 p-4";
  const muted = isDark ? "text-zinc-400" : "text-stone-500";
  const mutedSm = isDark ? "text-zinc-500" : "text-stone-400";
  const subLabel = isDark ? "text-xs uppercase tracking-[0.18em] text-zinc-500" : "text-xs uppercase tracking-[0.18em] text-stone-400";

  return (
    <DashboardShell user={user}>
      <div className="space-y-6">
        <BackLink href="/dashboard" label={copy.back} isDark={isDark} />

        <div className={card}>
          <p className={`text-xs uppercase tracking-[0.2em] ${mutedSm}`}>{copy.label}</p>
          <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">{copy.title}</h1>
          <p className={`mt-2 text-sm ${muted}`}>{copy.subtitle}</p>
          <p className={`mt-3 text-xs ${mutedSm}`}>@{user.name} · {user.role}</p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          <div className={innerCard}>
            <p className={subLabel}>{copy.total}</p>
            <p className="mt-3 text-3xl font-black tracking-tight">{items.length}</p>
          </div>
          <div className={innerCard}>
            <p className={subLabel}>{copy.access}</p>
            <p className="mt-3 text-3xl font-black tracking-tight">{errorMessage ? "!" : "OK"}</p>
          </div>
        </div>

        <div className={card}>
          <p className={subLabel}>{copy.title}</p>
          <div className="mt-6 space-y-3">
            {errorMessage ? (
              <p className="text-sm text-rose-500">{errorMessage}</p>
            ) : items.length === 0 ? (
              <p className={`text-sm ${muted}`}>{copy.empty}</p>
            ) : (
              items.map((artist) => (
                <Link key={artist.id} href={`/artists/${artist.username}`} className={isDark ? "flex items-center gap-3 rounded-2xl border border-white/10 bg-black/35 p-4" : "flex items-center gap-3 rounded-2xl border border-stone-200 bg-stone-50 p-4"}>
                  <ImageWithFallback src={artist.avatar_url.small} alt={artist.username} width={48} height={48} className="h-12 w-12 rounded-full object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{artist.full_name || artist.username}</p>
                    <p className={`truncate text-xs ${muted}`}>@{artist.username}</p>
                  </div>
                  <span className={`text-xs font-semibold ${mutedSm}`}>{artist.followers_count.toLocaleString("en-US")}</span>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
