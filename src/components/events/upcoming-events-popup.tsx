"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { fetchUpcomingPopupEvents, type EventListItem } from "@/lib/api/events";
import { usePreferences } from "@/components/ui/preferences-provider";

const STORAGE_KEY = "rg-upcoming-events-popup-seen";

function CalendarIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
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

function ArrowLeftIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}

function ArrowRightIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

export function UpcomingEventsPopup() {
  const pathname = usePathname();
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";
  const [events, setEvents] = useState<EventListItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [hasSeenPopup, setHasSeenPopup] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const shouldBlockPopup = useMemo(
    () => pathname.startsWith("/dashboard")
      || pathname.startsWith("/admin")
      || pathname.startsWith("/users")
      || pathname.startsWith("/checkout")
      || pathname.startsWith("/embed"),
    [pathname],
  );

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    setHasSeenPopup(window.localStorage.getItem(STORAGE_KEY) === "true");
  }, []);

  useEffect(() => {
    if (hasSeenPopup || shouldBlockPopup) {
      setIsOpen(false);
      return;
    }

    let cancelled = false;

    void fetchUpcomingPopupEvents().then((nextEvents) => {
      if (cancelled) {
        return;
      }

      setEvents(nextEvents);
      setActiveIndex(0);
      setIsOpen(nextEvents.length > 0);
    });

    return () => {
      cancelled = true;
    };
  }, [hasSeenPopup, shouldBlockPopup]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previous;
    };
  }, [isOpen]);

  const closePopup = () => {
    setIsOpen(false);
    setHasSeenPopup(true);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, "true");
    }
  };

  if (!isOpen || events.length === 0) {
    return null;
  }

  const activeEvent = events[activeIndex] ?? events[0];

  const dateLocale = locale === "fr" ? "fr-FR" : "en-US";
  const copy = locale === "fr"
      ? {
        kicker: "À ne pas manquer",
        title: "Les prochains événements arrivent",
        subtitle: "Voici les 3 événements les plus proches à découvrir maintenant.",
        date: "Date",
        place: "Lieu",
        tba: "A confirmer",
        open: "Voir l'événement",
        close: "Fermer",
        previous: "Précédent",
        next: "Suivant",
      }
    : {
        kicker: "Do not miss",
        title: "Upcoming events are live",
        subtitle: "Here are the 3 closest events worth checking right now.",
        date: "Date",
        place: "Venue",
        tba: "TBA",
        open: "View event",
        close: "Close",
        previous: "Previous",
        next: "Next",
      };

  return (
    <div className="fixed inset-0 z-[80]">
      <button
        type="button"
        aria-label={copy.close}
        onClick={closePopup}
        className="rg-apple-backdrop absolute inset-0"
      />

      <div className="absolute inset-x-3 top-1/2 max-h-[calc(100vh-2rem)] -translate-y-1/2 overflow-hidden sm:inset-x-6 lg:left-1/2 lg:right-auto lg:w-[min(64rem,calc(100vw-3rem))] lg:-translate-x-1/2">
        <div className={isDark ? "rg-apple-popup overflow-hidden border border-white/10 text-white shadow-2xl shadow-black/35" : "rg-apple-popup overflow-hidden border border-stone-300/80 text-stone-950 shadow-2xl shadow-stone-300/35"}>
          <div className={isDark ? "border-b border-white/10 px-5 py-4 sm:px-6" : "border-b border-stone-200 px-5 py-4 sm:px-6"}>
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className={isDark ? "text-[11px] uppercase tracking-[0.24em] text-zinc-500" : "text-[11px] uppercase tracking-[0.24em] text-stone-500"}>{copy.kicker}</p>
                <h2 className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">{copy.title}</h2>
                <p className={isDark ? "mt-2 text-sm text-zinc-300" : "mt-2 text-sm text-stone-600"}>{copy.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={closePopup}
                className={isDark ? "inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-zinc-200 hover:bg-white/10" : "inline-flex h-10 w-10 items-center justify-center rounded-full border border-stone-300 bg-white text-stone-700 hover:bg-stone-100"}
                aria-label={copy.close}
              >
                ×
              </button>
            </div>
          </div>

          <div className="max-h-[calc(100vh-10rem)] overflow-auto p-4 sm:p-6">
            <article className={isDark ? "overflow-hidden rounded-[1.75rem] border border-white/10 bg-black/30" : "overflow-hidden rounded-[1.75rem] border border-stone-200 bg-white/80"}>
              <div className="grid gap-0 lg:grid-cols-[1.15fr_minmax(0,1fr)]">
                <div className="relative aspect-[4/3] lg:aspect-auto lg:min-h-[26rem]">
                  <Image src={activeEvent.cover_url.large} alt={activeEvent.title} fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/5 to-transparent" />
                </div>

                <div className="flex flex-col justify-between gap-6 p-5 sm:p-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-4">
                      <p className={isDark ? "text-[11px] uppercase tracking-[0.22em] text-zinc-500" : "text-[11px] uppercase tracking-[0.22em] text-stone-500"}>
                        {activeEvent.author.full_name || activeEvent.author.username}
                      </p>
                      <p className={isDark ? "text-xs text-zinc-500" : "text-xs text-stone-500"}>
                        {activeIndex + 1}/{events.length}
                      </p>
                    </div>

                    <div>
                      <h3 className="text-2xl font-black leading-tight sm:text-3xl">{activeEvent.title}</h3>
                      <p className={isDark ? "mt-3 text-sm leading-7 text-zinc-300" : "mt-3 text-sm leading-7 text-stone-600"}>
                        {activeEvent.description}
                      </p>
                    </div>

                    <div className="space-y-2">
                      <div className={isDark ? "flex items-center gap-2 text-sm text-zinc-300" : "flex items-center gap-2 text-sm text-stone-600"}>
                        <CalendarIcon />
                        <span>{copy.date}: {activeEvent.event_start ? new Date(activeEvent.event_start).toLocaleDateString(dateLocale, { day: "numeric", month: "short", year: "numeric" }) : copy.tba}</span>
                      </div>
                      <div className={isDark ? "flex items-center gap-2 text-sm text-zinc-300" : "flex items-center gap-2 text-sm text-stone-600"}>
                        <MapPinIcon />
                        <span>{copy.place}: {activeEvent.city || activeEvent.venue || (activeEvent.online ? "Online" : "TBA")}</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-center gap-2">
                      {events.map((event, index) => (
                        <button
                          key={event.id}
                          type="button"
                          onClick={() => setActiveIndex(index)}
                          aria-label={`${index + 1}`}
                          className={index === activeIndex
                            ? "h-2.5 w-8 rounded-full bg-brand-600"
                            : isDark
                              ? "h-2.5 w-2.5 rounded-full bg-white/20"
                              : "h-2.5 w-2.5 rounded-full bg-stone-300"}
                        />
                      ))}
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row">
                      <button
                        type="button"
                        onClick={() => setActiveIndex((current) => (current <= 0 ? events.length - 1 : current - 1))}
                        className={isDark ? "inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-white hover:bg-white/10" : "inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-stone-300 bg-white px-4 py-3 text-sm font-semibold text-stone-900 hover:bg-stone-100"}
                      >
                        <ArrowLeftIcon />
                        {copy.previous}
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveIndex((current) => (current >= events.length - 1 ? 0 : current + 1))}
                        className={isDark ? "inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-white hover:bg-white/10" : "inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-stone-300 bg-white px-4 py-3 text-sm font-semibold text-stone-900 hover:bg-stone-100"}
                      >
                        {copy.next}
                        <ArrowRightIcon />
                      </button>
                    </div>

                    <Link
                      href={`/events/${activeEvent.slug}`}
                      onClick={closePopup}
                      className={isDark ? "inline-flex w-full items-center justify-center rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-black hover:bg-zinc-200" : "inline-flex w-full items-center justify-center rounded-2xl bg-stone-950 px-4 py-3 text-sm font-semibold text-white hover:bg-stone-800"}
                    >
                      {copy.open}
                    </Link>
                  </div>
                </div>
              </div>
            </article>
          </div>
        </div>
      </div>
    </div>
  );
}
