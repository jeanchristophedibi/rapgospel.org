"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { FooterSection } from "@/components/sections/footer-section";
import { NavbarSection } from "@/components/sections/navbar-section";
import { ConstructionPage } from "@/components/system/construction-page";
import { ImageWithFallback } from "@/components/ui/image-with-fallback";
import { usePreferences } from "@/components/ui/preferences-provider";
import { getPublicEventsApiBaseUrl, mapEventListItem, type EventListItem } from "@/lib/api/events";
import { buildCurrencyUrl } from "@/lib/currency";
import { listenerFetch } from "@/lib/api-base-url";
import { isMaintenanceMessage, toUserFacingErrorMessage } from "@/lib/debug-mode";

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

export function EventsPage() {
  const { locale, theme, currency } = usePreferences();
  const isDark = theme === "dark";
  const [events, setEvents] = useState<EventListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const copy = locale === "fr"
    ? {
        label: "Agenda communautaire",
        title: "Événements",
        subtitle: "Sessions, showcases live, formats hybrides et rassemblements communautaires.",
        upcoming: "A venir",
        past: "Passes",
        featured: "Prochain événement",
        free: "Gratuit",
        online: "En ligne",
        tickets: "Billets",
        watchLive: "Regarder en direct",
        getTickets: "Prendre des billets",
        loading: "Chargement des événements...",
        empty: "Aucun événement disponible.",
      }
    : {
        label: "Community Calendar",
        title: "Events",
        subtitle: "Sessions, live showcases, hybrid formats, and community gatherings.",
        upcoming: "Upcoming",
        past: "Past",
        featured: "Next event",
        free: "Free",
        online: "Online",
        tickets: "Tickets",
        watchLive: "Watch live",
        getTickets: "Get tickets",
        loading: "Loading events...",
        empty: "No events available.",
      };

  useEffect(() => {
    const apiBaseUrl = getPublicEventsApiBaseUrl();

    if (!apiBaseUrl) {
      setErrorMessage("Missing NEXT_PUBLIC_RAPGOSPEL_API_URL configuration.");
      setIsLoading(false);
      return;
    }

    const controller = new AbortController();
    const url = new URL(`${apiBaseUrl}/events`);
    url.searchParams.set("scope", "all");

    setIsLoading(true);
    setErrorMessage(null);

    listenerFetch(buildCurrencyUrl(url.toString(), currency), {
      headers: { Accept: "application/json" },
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(`Unable to load events (${response.status}).`);
        }

        return response.json() as Promise<Record<string, unknown>>;
      })
      .then((payload) => {
        const rawItems = Array.isArray(payload.data)
          ? payload.data
          : Array.isArray(payload.events)
            ? payload.events
            : [];
        setEvents(rawItems.map(mapEventListItem));
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }

        setEvents([]);
        setErrorMessage(toUserFacingErrorMessage(error instanceof Error ? error.message : "Unable to reach events endpoint.", locale));
      })
      .finally(() => {
        setIsLoading(false);
      });

    return () => controller.abort();
  }, [currency]);

  // Fixed when the page opens: the upcoming/past split must not depend on a clock read during render.
  const [now] = useState(() => Date.now());
  const [featured, upcoming, past] = useMemo(() => {
    const upcomingItems = events
      .filter((item) => new Date(item.event_start).getTime() >= now)
      .sort((left, right) => new Date(left.event_start).getTime() - new Date(right.event_start).getTime());
    const pastItems = events
      .filter((item) => new Date(item.event_start).getTime() < now)
      .sort((left, right) => new Date(right.event_start).getTime() - new Date(left.event_start).getTime());

    return [upcomingItems[0] ?? null, upcomingItems.slice(1), pastItems] as const;
  }, [events, now]);

  const dateLocale = locale === "fr" ? "fr-FR" : "en-US";
  const formatDate = (value: string) =>
    new Date(value).toLocaleDateString(dateLocale, { month: "short", day: "numeric", year: "numeric" });
  const formatTime = (value: string) =>
    new Date(value).toLocaleTimeString(dateLocale, { hour: "2-digit", minute: "2-digit" });

  if (isMaintenanceMessage(errorMessage, locale)) {
    return (
      <ConstructionPage
        title={locale === "fr" ? "Événements en construction" : "Events under construction"}
        description={locale === "fr"
          ? "La page événements ne reçoit pas encore un flux exploitable. Elle bascule donc sur l'état site en construction tant que le service reste instable."
          : "The events page does not receive usable content yet. It falls back to the under construction state while the service remains unstable."}
        primaryHref="/"
        primaryLabel={locale === "fr" ? "Retour a l'accueil" : "Back home"}
        secondaryLabel={locale === "fr" ? "Recharger la page" : "Reload page"}
        onSecondaryClick={() => {
          window.location.reload();
        }}
      />
    );
  }

  const renderCard = (event: EventListItem, index = 0) => (
    <article
      key={event.id}
      className={isDark
        ? "group overflow-hidden rounded-[1.75rem] border border-white/10 bg-zinc-950/85 transition-all duration-500 hover:-translate-y-2 hover:border-white/20 hover:shadow-[0_30px_65px_-40px_rgba(0,0,0,0.9)]"
        : "group overflow-hidden rounded-[1.75rem] border border-stone-300 bg-white transition-all duration-500 hover:-translate-y-2 hover:border-stone-500 hover:shadow-[0_30px_65px_-40px_rgba(0,0,0,0.2)]"}
      style={{ animation: `rg-card-rise 760ms ease-out ${index * 80}ms both` }}
    >
      <Link href={`/events/${event.slug}`} className="block">
        <div className="relative aspect-[16/10] overflow-hidden">
          <ImageWithFallback src={event.cover_url.large} alt={event.title} width={960} height={600} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.08]" />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/15 to-transparent" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.18),transparent_34%)] opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
          <div className="absolute left-4 top-4 flex gap-2">
            <span className="rounded-full border border-white/20 bg-black/50 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-white">
              {formatDate(event.event_start)}
            </span>
            {event.online ? (
              <span className="flex items-center gap-1 rounded-full border border-white/20 bg-black/50 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-white">
                <WifiIcon />
                {copy.online}
              </span>
            ) : null}
          </div>
          <div className="absolute inset-x-0 bottom-0 p-5 text-white">
            <h2 className="text-2xl font-black tracking-tight transition-transform duration-500 group-hover:-translate-y-1">{event.title}</h2>
            <p className="mt-2 text-sm text-zinc-300">{event.description}</p>
          </div>
        </div>
      </Link>

      <div className="grid gap-4 p-5">
        <div className="flex items-center gap-2 text-sm">
          {event.online ? <WifiIcon /> : <MapPinIcon />}
          <span className={isDark ? "text-zinc-400" : "text-stone-600"}>
            {event.online ? copy.online : [event.venue, event.city].filter(Boolean).join(", ") || "TBA"}
          </span>
          <span className={isDark ? "text-zinc-700" : "text-stone-300"}>·</span>
          <span className={isDark ? "text-zinc-400" : "text-stone-600"}>{formatTime(event.event_start)}</span>
        </div>

        <div className="flex items-center justify-between gap-3">
          <div>
            <p className={isDark ? "text-xs uppercase tracking-[0.18em] text-zinc-500" : "text-xs uppercase tracking-[0.18em] text-stone-500"}>
              {event.access.mode === "live" ? copy.online : copy.tickets}
            </p>
            <p className="mt-1 text-lg font-semibold">
              {event.access.mode === "live" ? copy.free : event.access.price_label}
            </p>
          </div>
          <Link
            href={event.access.href}
            className={isDark
              ? "inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold text-white transition hover:border-white/30"
              : "inline-flex items-center gap-2 rounded-full border border-stone-300 bg-stone-100 px-4 py-2 text-sm font-semibold text-stone-950 transition hover:border-stone-500"}
          >
            {event.access.mode === "live" ? copy.watchLive : copy.getTickets}
            <ArrowRightIcon />
          </Link>
        </div>
      </div>
    </article>
  );

  return (
    <main className={isDark ? "min-h-screen bg-black text-white" : "min-h-screen bg-stone-100 text-stone-950"}>
      <NavbarSection />

      <section className="px-4 py-8 sm:px-8 md:py-16">
        <div className="mx-auto max-w-6xl">
          <div className="max-w-3xl animate-[rg-card-rise_720ms_ease-out_both]">
            <div className={isDark ? "mb-4 inline-flex rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.24em] text-zinc-400" : "mb-4 inline-flex rounded-full border border-stone-300 bg-white px-4 py-2 text-xs uppercase tracking-[0.24em] text-stone-500"}>
              {copy.label}
            </div>
            <h1 className="text-3xl font-black tracking-tighter sm:text-5xl md:text-6xl">{copy.title}</h1>
            <p className={isDark ? "mt-4 max-w-2xl text-base text-zinc-400 md:text-lg" : "mt-4 max-w-2xl text-base text-stone-600 md:text-lg"}>
              {copy.subtitle}
            </p>
          </div>

          {errorMessage ? (
            <div className={isDark ? "mt-8 rounded-3xl border border-red-500/20 bg-red-500/10 px-6 py-8 text-sm text-red-200" : "mt-8 rounded-3xl border border-red-300 bg-red-50 px-6 py-8 text-sm text-red-700"}>
              {errorMessage}
            </div>
          ) : isLoading ? (
            <div className={isDark ? "mt-8 rounded-3xl border border-dashed border-white/10 px-6 py-16 text-center text-zinc-400" : "mt-8 rounded-3xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center text-stone-600"}>
              {copy.loading}
            </div>
          ) : events.length === 0 ? (
            <div className={isDark ? "mt-8 rounded-3xl border border-dashed border-white/10 px-6 py-16 text-center text-zinc-400" : "mt-8 rounded-3xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center text-stone-600"}>
              {copy.empty}
            </div>
          ) : (
            <>
              {featured ? (
                <div className="mt-10">
                  <p className={isDark ? "mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500" : "mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-stone-500"}>
                    {copy.featured}
                  </p>
                  {renderCard(featured, 0)}
                </div>
              ) : null}

              <section className="mt-12">
                <h2 className="text-2xl font-black tracking-tight">{copy.upcoming}</h2>
                <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                  {upcoming.map((event, index) => renderCard(event, index))}
                </div>
              </section>

              <section className="mt-12">
                <h2 className="text-2xl font-black tracking-tight">{copy.past}</h2>
                <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                  {past.map((event, index) => renderCard(event, index))}
                </div>
              </section>
            </>
          )}
        </div>
      </section>

      <FooterSection />
    </main>
  );
}
