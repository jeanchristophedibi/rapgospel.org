"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { BackLink } from "@/components/ui/back-link";
import { usePreferences } from "@/components/ui/preferences-provider";
import { fetchManagedTracks } from "@/lib/api/dashboard-pages";
import type { TrackListItem } from "@/lib/api/tracks";
import { type SessionUser } from "@/lib/auth-constants";

export function DashboardTracksPage({ user }: { user: SessionUser }) {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";
  const [tracks, setTracks] = useState<TrackListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    setIsLoading(true);
    setErrorMessage(null);

    fetchManagedTracks(user.username)
      .then((items) => {
        if (!cancelled) {
          setTracks(items);
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setTracks([]);
          setErrorMessage(error instanceof Error ? error.message : "Unable to load tracks.");
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [user.username]);

  const stats = useMemo(() => ({
    total: tracks.length,
    listens: tracks.reduce((sum, track) => sum + track.listens_count, 0),
    saves: tracks.reduce((sum, track) => sum + track.saves_count, 0),
    comments: tracks.reduce((sum, track) => sum + track.comments_count, 0),
  }), [tracks]);

  const copy = locale === "fr"
    ? {
        back: "Tableau de bord",
        label: "Artiste",
        title: "Mes morceaux",
        sub: "Vos titres sont charges depuis l'API backend, filtres sur votre username artiste.",
        upload: "Publier un titre",
        statTotal: "Titres",
        statListens: "Ecoutes",
        statSaves: "Sauvegardes",
        statComments: "Commentaires",
        kind: "Type",
        listens: "Ecoutes",
        saves: "Sauvegardes",
        createdAt: "Ajoute le",
        edit: "Modifier",
        empty: "Aucun morceau remonte depuis l'API pour ce profil.",
        loading: "Chargement des morceaux...",
      }
    : {
        back: "Dashboard",
        label: "Artist",
        title: "My tracks",
        sub: "Tracks are loaded from the backend API and filtered on your artist username.",
        upload: "Upload a track",
        statTotal: "Tracks",
        statListens: "Listens",
        statSaves: "Saves",
        statComments: "Comments",
        kind: "Type",
        listens: "Listens",
        saves: "Saves",
        createdAt: "Added",
        edit: "Edit",
        empty: "No track is currently returned by the API for this profile.",
        loading: "Loading tracks...",
      };

  const card = isDark
    ? "rounded-[1.75rem] border border-white/10 bg-zinc-950/85 p-5 sm:p-6 md:p-8"
    : "rounded-[1.75rem] border border-stone-200 bg-white p-5 sm:p-6 md:p-8";
  const innerCard = isDark
    ? "rounded-[1.25rem] border border-white/10 bg-black/35 p-4"
    : "rounded-[1.25rem] border border-stone-200 bg-stone-50 p-4";
  const subLabel = isDark
    ? "text-xs uppercase tracking-[0.18em] text-zinc-500"
    : "text-xs uppercase tracking-[0.18em] text-stone-400";
  const muted = isDark ? "text-zinc-400" : "text-stone-500";
  const mutedSm = isDark ? "text-zinc-500" : "text-stone-400";

  return (
    <DashboardShell user={user}>
      <div className="space-y-6">
        <BackLink href="/dashboard" label={copy.back} isDark={isDark} />

        <div className={card}>
          <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-start sm:justify-between">
            <div>
              <p className={`text-xs uppercase tracking-[0.2em] ${mutedSm}`}>{copy.label}</p>
              <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">{copy.title}</h1>
              <p className={`mt-2 text-sm ${muted}`}>{copy.sub}</p>
              <p className={`mt-3 text-xs ${mutedSm}`}>@{user.username} · {user.role}</p>
            </div>
            <Link
              href="/tracks/new"
              className={isDark
                ? "shrink-0 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-black transition hover:bg-zinc-200"
                : "shrink-0 rounded-xl bg-stone-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-stone-800"}
            >
              {copy.upload}
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          <div className={innerCard}>
            <p className={subLabel}>{copy.statTotal}</p>
            <p className="mt-3 text-3xl font-black tracking-tight">{stats.total}</p>
          </div>
          <div className={innerCard}>
            <p className={subLabel}>{copy.statListens}</p>
            <p className="mt-3 text-3xl font-black tracking-tight">{stats.listens.toLocaleString("en-US")}</p>
          </div>
          <div className={innerCard}>
            <p className={subLabel}>{copy.statSaves}</p>
            <p className="mt-3 text-3xl font-black tracking-tight">{stats.saves.toLocaleString("en-US")}</p>
          </div>
          <div className={innerCard}>
            <p className={subLabel}>{copy.statComments}</p>
            <p className="mt-3 text-3xl font-black tracking-tight">{stats.comments.toLocaleString("en-US")}</p>
          </div>
        </div>

        <div className={card}>
          <p className={subLabel}>{copy.title}</p>
          <div className="mt-6 space-y-3">
            {errorMessage ? (
              <p className="text-sm text-rose-500">{errorMessage}</p>
            ) : isLoading ? (
              <p className={`text-sm ${muted}`}>{copy.loading}</p>
            ) : tracks.length === 0 ? (
              <p className={`text-sm ${muted}`}>{copy.empty}</p>
            ) : (
              tracks.map((track) => (
                <div
                  key={track.id}
                  className={isDark ? "rounded-2xl border border-white/10 bg-black/35 p-4" : "rounded-2xl border border-stone-200 bg-stone-50 p-4"}
                >
                  <div className="flex items-start gap-3">
                    <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${isDark ? "border-white/15 bg-white/8 text-zinc-400" : "border-stone-300 bg-white text-stone-500"}`}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
                        <path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" />
                      </svg>
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{track.title}</p>
                      <p className={`truncate text-xs ${mutedSm}`}>{copy.kind}: {track.kind}</p>
                    </div>

                    <Link
                      href={`/tracks/${track.slug}/edit`}
                      className={`text-xs font-semibold transition ${isDark ? "text-zinc-400 hover:text-white" : "text-stone-500 hover:text-stone-950"}`}
                    >
                      {copy.edit}
                    </Link>
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-3">
                    <div>
                      <p className={`text-[11px] uppercase tracking-[0.18em] ${mutedSm}`}>{copy.listens}</p>
                      <p className="mt-1 text-sm font-semibold">{track.listens_count.toLocaleString("en-US")}</p>
                    </div>
                    <div>
                      <p className={`text-[11px] uppercase tracking-[0.18em] ${mutedSm}`}>{copy.saves}</p>
                      <p className="mt-1 text-sm font-semibold">{track.saves_count.toLocaleString("en-US")}</p>
                    </div>
                    <div>
                      <p className={`text-[11px] uppercase tracking-[0.18em] ${mutedSm}`}>{copy.createdAt}</p>
                      <p className="mt-1 text-sm font-semibold">{track.created_at ? new Date(track.created_at).toLocaleDateString(locale === "fr" ? "fr-FR" : "en-US") : "-"}</p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
