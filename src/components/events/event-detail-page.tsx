"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/components/auth/auth-provider";
import { FooterSection } from "@/components/sections/footer-section";
import { NavbarSection } from "@/components/sections/navbar-section";
import { ImageWithFallback } from "@/components/ui/image-with-fallback";
import { usePreferences } from "@/components/ui/preferences-provider";
import { ShareButton } from "@/components/ui/share-button";
import { toggleEventSave } from "@/lib/api/social-dashboard";
import { getPublicEventsApiBaseUrl, mapEventDetail, type EventDetailItem } from "@/lib/api/events";
import { listenerFetch } from "@/lib/api-base-url";

function ChevronLeftIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}

function ArrowRightIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  );
}

function MapPinIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 3" />
    </svg>
  );
}

function WifiIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <path d="M5 12.55a11 11 0 0 1 14.08 0" />
      <path d="M1.42 9a16 16 0 0 1 21.16 0" />
      <path d="M8.53 16.11a6 6 0 0 1 6.95 0" />
      <circle cx="12" cy="20" r="1" fill="currentColor" />
    </svg>
  );
}

export function EventDetailPage({ slug }: { slug: string }) {
  const { user } = useAuth();
  const { locale, theme } = usePreferences();
  const isDark = theme === "dark";
  const [event, setEvent] = useState<EventDetailItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [savesCount, setSavesCount] = useState(0);

  const copy = locale === "fr"
    ? {
        back: "Retour aux evenements",
        about: "A propos",
        lineup: "Lineup",
        relatedEvents: "Autres evenements",
        date: "Date",
        time: "Heure",
        location: "Lieu",
        host: "Organisateur",
        getTickets: "Prendre des billets",
        watchLive: "Regarder en direct",
        save: "Sauvegarder",
        online: "En ligne",
        free: "Gratuit",
        share: "Partager",
        loading: "Chargement de l'evenement...",
        failed: "Impossible de charger cet evenement.",
        noLineup: "Aucun lineup disponible.",
        noRelated: "Aucun evenement lie.",
      }
    : {
        back: "Back to events",
        about: "About",
        lineup: "Lineup",
        relatedEvents: "Other events",
        date: "Date",
        time: "Time",
        location: "Location",
        host: "Host",
        getTickets: "Get tickets",
        watchLive: "Watch live",
        save: "Save",
        online: "Online",
        free: "Free",
        share: "Share",
        loading: "Loading event...",
        failed: "Unable to load this event.",
        noLineup: "No lineup available.",
        noRelated: "No related events.",
      };

  useEffect(() => {
    const apiBaseUrl = getPublicEventsApiBaseUrl();

    if (!apiBaseUrl) {
      setErrorMessage("Missing NEXT_PUBLIC_RAPGOSPEL_API_URL configuration.");
      setIsLoading(false);
      return;
    }

    const controller = new AbortController();
    setIsLoading(true);
    setErrorMessage(null);

    listenerFetch(`${apiBaseUrl}/events/${slug}`, {
      headers: { Accept: "application/json" },
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(response.status === 404 ? "Event not found." : `Unable to load event (${response.status}).`);
        }

        return response.json() as Promise<Record<string, unknown>>;
      })
      .then((payload) => {
        setEvent(mapEventDetail(payload));
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }

        setEvent(null);
        setErrorMessage(error instanceof Error ? error.message : copy.failed);
      })
      .finally(() => {
        setIsLoading(false);
      });

    return () => controller.abort();
  }, [slug, copy.failed]);

  const dateLocale = locale === "fr" ? "fr-FR" : "en-US";
  const formatDate = (value: string) => new Date(value).toLocaleDateString(dateLocale, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
  const formatTime = (value: string) => new Date(value).toLocaleTimeString(dateLocale, {
    hour: "2-digit",
    minute: "2-digit",
  });

  if (!event) {
    return (
      <main className={isDark ? "min-h-screen bg-black text-white pb-24" : "min-h-screen bg-stone-100 text-stone-950 pb-24"}>
        <NavbarSection />
        <section className="px-4 py-10 sm:px-8">
          <div className="mx-auto max-w-4xl">
            <div className={isLoading
              ? (isDark ? "rounded-2xl border border-dashed border-white/10 bg-zinc-950/60 px-6 py-5 text-sm text-zinc-400" : "rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-5 text-sm text-stone-600")
              : (isDark ? "rounded-2xl border border-red-500/20 bg-red-500/10 px-6 py-5 text-sm text-red-200" : "rounded-2xl border border-red-300 bg-red-50 px-6 py-5 text-sm text-red-700")}
            >
              {isLoading ? copy.loading : (errorMessage || copy.failed)}
            </div>
          </div>
        </section>
      </main>
    );
  }

  const handleToggleSave = async () => {
    if (!user || !event) {
      return;
    }

    try {
      const payload = await toggleEventSave(event.slug, !saved);
      setSaved(payload.saved);
      setSavesCount(payload.saves_count);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : copy.failed);
    }
  };

  const location = event.online
    ? copy.online
    : [event.venue, event.city].filter(Boolean).join(", ") || "TBA";

  return (
    <main className={isDark ? "min-h-screen bg-black text-white" : "min-h-screen bg-stone-100 text-stone-950"}>
      <NavbarSection />

      <section className="px-4 py-8 sm:px-8 sm:py-10">
        <div className="mx-auto max-w-6xl">
          <Link href="/events" className={isDark ? "inline-flex items-center gap-1.5 text-sm text-zinc-400 transition hover:text-white" : "inline-flex items-center gap-1.5 text-sm text-stone-600 transition hover:text-stone-950"}>
            <ChevronLeftIcon />
            {copy.back}
          </Link>

          <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
            <div className="space-y-6">
              <div className="relative overflow-hidden rounded-[2rem] animate-[rg-card-rise_760ms_ease-out_both]">
                <ImageWithFallback src={event.cover_url.large} alt={event.title} width={1440} height={900} className="aspect-video w-full object-cover animate-[rg-hero-image-drift_7s_ease-in-out_infinite_alternate]" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.2),transparent_36%)]" />
                <div className="absolute inset-x-0 bottom-0 p-6 md:p-8">
                  <h1 className="max-w-3xl text-3xl font-black tracking-tight text-white md:text-5xl animate-[rg-hero-copy-rise_720ms_ease-out_both]">{event.title}</h1>
                  <p className="mt-2 text-sm text-white/70">{location}</p>
                </div>
              </div>

              <div className={isDark ? "animate-[rg-card-rise_840ms_ease-out_both] rounded-2xl border border-white/10 bg-zinc-950/75 p-5" : "animate-[rg-card-rise_840ms_ease-out_both] rounded-2xl border border-stone-300 bg-white p-5"}>
                <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <Link
                  href={event.access.href}
                  className={isDark ? "inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-black transition hover:bg-zinc-200" : "inline-flex items-center gap-2 rounded-xl bg-stone-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-stone-800"}
                >
                  {event.access.mode === "live" ? copy.watchLive : copy.getTickets}
                  <ArrowRightIcon />
                </Link>
                <span className={isDark ? "rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-bold" : "rounded-xl border border-stone-300 bg-stone-50 px-4 py-3 text-sm font-bold"}>
                  {event.access.mode === "live" ? copy.free : event.access.price_label}
                </span>
                <button
                  type="button"
                  onClick={() => void handleToggleSave()}
                  disabled={!user}
                  className={isDark ? "rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-zinc-300 transition hover:text-white disabled:opacity-50" : "rounded-xl border border-stone-300 bg-stone-50 px-4 py-3 text-sm font-semibold text-stone-700 transition hover:text-stone-950 disabled:opacity-50"}
                >
                  {copy.save} · {savesCount || event.saves_count}
                </button>
                <div className="sm:ml-auto">
                  <ShareButton isDark={isDark} label={copy.share} copiedLabel={locale === "fr" ? "Copie !" : "Copied!"} />
                </div>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  { icon: <CalendarIcon />, label: copy.date, value: formatDate(event.event_start) },
                  { icon: <ClockIcon />, label: copy.time, value: formatTime(event.event_start) },
                  { icon: event.online ? <WifiIcon /> : <MapPinIcon />, label: copy.location, value: location },
                ].map((item) => (
                  <div key={item.label} className={isDark ? "rounded-2xl border border-white/10 bg-zinc-950/70 p-4" : "rounded-2xl border border-stone-300 bg-white p-4"}>
                    <div className={isDark ? "text-zinc-500" : "text-stone-500"}>{item.icon}</div>
                    <p className={isDark ? "mt-3 text-xs uppercase tracking-[0.18em] text-zinc-500" : "mt-3 text-xs uppercase tracking-[0.18em] text-stone-500"}>{item.label}</p>
                    <p className="mt-2 text-sm font-semibold">{item.value}</p>
                  </div>
                ))}
              </div>

              <section className={isDark ? "rounded-[2rem] border border-white/10 bg-zinc-950/75 p-6" : "rounded-[2rem] border border-stone-300 bg-white p-6"}>
                <h2 className="text-xl font-black tracking-tight">{copy.about}</h2>
                <p className={isDark ? "mt-4 max-w-3xl text-base leading-8 text-zinc-300" : "mt-4 max-w-3xl text-base leading-8 text-stone-700"}>{event.description}</p>
              </section>

              <section className={isDark ? "animate-[rg-card-rise_920ms_ease-out_both] rounded-[2rem] border border-white/10 bg-zinc-950/75 p-6" : "animate-[rg-card-rise_920ms_ease-out_both] rounded-[2rem] border border-stone-300 bg-white p-6"}>
                <h2 className="text-xl font-black tracking-tight">{copy.lineup}</h2>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {event.lineup.length > 0 ? event.lineup.map((artist) => (
                    <Link
                      key={artist.username}
                      href={`/artists/${artist.username}`}
                      className={isDark ? "flex items-center gap-4 rounded-xl border border-white/10 bg-black/40 p-4 transition hover:border-white/20" : "flex items-center gap-4 rounded-xl border border-stone-300 bg-stone-50 p-4 transition hover:border-stone-500"}
                    >
                      <ImageWithFallback src={artist.avatar_url.small} alt={artist.username} width={48} height={48} className="h-12 w-12 rounded-full object-cover" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{artist.full_name || artist.name || artist.username}</p>
                        <p className={isDark ? "truncate text-xs text-zinc-400" : "truncate text-xs text-stone-600"}>@{artist.username}</p>
                      </div>
                    </Link>
                  )) : (
                    <div className={isDark ? "rounded-xl border border-dashed border-white/10 bg-black/35 p-4 text-sm text-zinc-400" : "rounded-xl border border-dashed border-stone-300 bg-stone-50 p-4 text-sm text-stone-600"}>
                      {copy.noLineup}
                    </div>
                  )}
                </div>
              </section>
            </div>

            <aside className="space-y-5 lg:sticky lg:top-24">
              <section className={isDark ? "rounded-[2rem] border border-white/10 bg-zinc-950/80 p-6" : "rounded-[2rem] border border-stone-300 bg-white p-6"}>
                <p className={isDark ? "mb-3 text-xs uppercase tracking-[0.18em] text-zinc-500" : "mb-3 text-xs uppercase tracking-[0.18em] text-stone-500"}>{copy.host}</p>
                <Link href={`/artists/${event.author.username}`} className="flex items-center gap-3">
                  <ImageWithFallback src={event.author.avatar_url.small} alt={event.author.username} width={44} height={44} className="h-11 w-11 rounded-full object-cover" />
                  <div>
                    <p className="text-sm font-semibold">{event.author.full_name || event.author.name || event.author.username}</p>
                    <p className={isDark ? "text-xs text-zinc-400" : "text-xs text-stone-600"}>@{event.author.username}</p>
                  </div>
                </Link>
              </section>

              <section className={isDark ? "animate-[rg-card-rise_1000ms_ease-out_both] rounded-[2rem] border border-white/10 bg-zinc-950/80 p-6" : "animate-[rg-card-rise_1000ms_ease-out_both] rounded-[2rem] border border-stone-300 bg-white p-6"}>
                <h3 className="text-lg font-semibold">{copy.relatedEvents}</h3>
                <div className="mt-4 space-y-3">
                  {event.related_events.length > 0 ? event.related_events.map((related) => (
                    <Link key={related.id} href={`/events/${related.slug}`} className={isDark ? "flex items-center gap-3 rounded-xl border border-white/10 bg-black/35 p-3 transition hover:border-white/20" : "flex items-center gap-3 rounded-xl border border-stone-300 bg-stone-50 p-3 transition hover:border-stone-500"}>
                      <ImageWithFallback src={related.cover_url.small} alt={related.title} width={48} height={48} className="h-12 w-12 rounded-xl object-cover" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{related.title}</p>
                        <p className={isDark ? "truncate text-xs text-zinc-400" : "truncate text-xs text-stone-600"}>{new Date(related.event_start).toLocaleDateString(dateLocale, { month: "short", day: "numeric", year: "numeric" })}</p>
                      </div>
                    </Link>
                  )) : (
                    <div className={isDark ? "rounded-xl border border-dashed border-white/10 bg-black/35 p-4 text-sm text-zinc-400" : "rounded-xl border border-dashed border-stone-300 bg-stone-50 p-4 text-sm text-stone-600"}>
                      {copy.noRelated}
                    </div>
                  )}
                </div>
              </section>
            </aside>
          </div>
        </div>
      </section>

      <FooterSection />
    </main>
  );
}
