"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { BackLink } from "@/components/ui/back-link";
import { usePreferences } from "@/components/ui/preferences-provider";
import { fetchManagedEvents } from "@/lib/api/dashboard-pages";
import type { EventListItem } from "@/lib/api/events";
import { type SessionUser } from "@/lib/auth-constants";

export function DashboardEventsPage({ user }: { user: SessionUser }) {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";
  const [events, setEvents] = useState<EventListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    setIsLoading(true);
    setErrorMessage(null);

    fetchManagedEvents(user.username)
      .then((items) => {
        if (!cancelled) {
          setEvents(items);
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setEvents([]);
          setErrorMessage(error instanceof Error ? error.message : "Unable to load events.");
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

  const stats = useMemo(() => {
    const now = Date.now();
    const upcoming = events.filter((event) => new Date(event.event_start).getTime() >= now);
    const past = events.filter((event) => new Date(event.event_start).getTime() < now);
    const online = events.filter((event) => event.online);

    return {
      upcoming: upcoming.length,
      past: past.length,
      online: online.length,
      totalSaves: events.reduce((sum, event) => sum + event.saves_count, 0),
    };
  }, [events]);

  const copy = locale === "fr"
    ? {
        back: "Tableau de bord",
        label: user.role === "event_organizer" ? "Organisateur" : "Artiste",
        title: "Mes evenements",
        sub: "Les evenements viennent du backend via votre profil artiste public.",
        create: "Creer un evenement",
        statUpcoming: "A venir",
        statPast: "Passes",
        statOnline: "En ligne",
        statSaves: "Sauvegardes",
        online: "En ligne",
        venue: "Lieu",
        saves: "Sauvegardes",
        date: "Date",
        edit: "Gerer",
        empty: "Aucun evenement remonte depuis l'API pour ce profil.",
        loading: "Chargement des evenements...",
      }
    : {
        back: "Dashboard",
        label: user.role === "event_organizer" ? "Organizer" : "Artist",
        title: "My events",
        sub: "Events are loaded from the backend through your public artist profile.",
        create: "Create an event",
        statUpcoming: "Upcoming",
        statPast: "Past",
        statOnline: "Online",
        statSaves: "Saves",
        online: "Online",
        venue: "Venue",
        saves: "Saves",
        date: "Date",
        edit: "Manage",
        empty: "No event is currently returned by the API for this profile.",
        loading: "Loading events...",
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
              href="/events/new"
              className={isDark
                ? "shrink-0 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-black transition hover:bg-zinc-200"
                : "shrink-0 rounded-xl bg-stone-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-stone-800"}
            >
              {copy.create}
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          <div className={innerCard}>
            <p className={subLabel}>{copy.statUpcoming}</p>
            <p className="mt-3 text-3xl font-black tracking-tight">{stats.upcoming}</p>
          </div>
          <div className={innerCard}>
            <p className={subLabel}>{copy.statPast}</p>
            <p className="mt-3 text-3xl font-black tracking-tight">{stats.past}</p>
          </div>
          <div className={innerCard}>
            <p className={subLabel}>{copy.statOnline}</p>
            <p className="mt-3 text-3xl font-black tracking-tight">{stats.online}</p>
          </div>
          <div className={innerCard}>
            <p className={subLabel}>{copy.statSaves}</p>
            <p className="mt-3 text-3xl font-black tracking-tight">{stats.totalSaves.toLocaleString("en-US")}</p>
          </div>
        </div>

        <div className={card}>
          <p className={subLabel}>{copy.title}</p>
          <div className="mt-6 space-y-3">
            {errorMessage ? (
              <p className="text-sm text-rose-500">{errorMessage}</p>
            ) : isLoading ? (
              <p className={`text-sm ${muted}`}>{copy.loading}</p>
            ) : events.length === 0 ? (
              <p className={`text-sm ${muted}`}>{copy.empty}</p>
            ) : (
              events.map((event) => (
                <div
                  key={event.id}
                  className={isDark ? "rounded-2xl border border-white/10 bg-black/35 p-4" : "rounded-2xl border border-stone-200 bg-stone-50 p-4"}
                >
                  <div className="flex items-start gap-3">
                    <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${isDark ? "border-white/15 bg-white/8 text-zinc-400" : "border-stone-300 bg-white text-stone-500"}`}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
                        <rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" />
                      </svg>
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{event.title}</p>
                      <p className={`truncate text-xs ${mutedSm}`}>{event.online ? copy.online : [event.venue, event.city].filter(Boolean).join(", ") || "-"}</p>
                    </div>

                    <Link
                      href={`/events/${event.slug}/edit`}
                      className={`text-xs font-semibold transition ${isDark ? "text-zinc-400 hover:text-white" : "text-stone-500 hover:text-stone-950"}`}
                    >
                      {copy.edit}
                    </Link>
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-3">
                    <div>
                      <p className={`text-[11px] uppercase tracking-[0.18em] ${mutedSm}`}>{copy.date}</p>
                      <p className="mt-1 text-sm font-semibold">{event.event_start ? new Date(event.event_start).toLocaleDateString(locale === "fr" ? "fr-FR" : "en-US") : "-"}</p>
                    </div>
                    <div>
                      <p className={`text-[11px] uppercase tracking-[0.18em] ${mutedSm}`}>{copy.venue}</p>
                      <p className="mt-1 text-sm font-semibold">{event.online ? copy.online : event.venue || event.city || "-"}</p>
                    </div>
                    <div>
                      <p className={`text-[11px] uppercase tracking-[0.18em] ${mutedSm}`}>{copy.saves}</p>
                      <p className="mt-1 text-sm font-semibold">{event.saves_count.toLocaleString("en-US")}</p>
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
