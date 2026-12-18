import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { Post } from "@/data/home-data";
import type { EventListItem } from "@/lib/api/events";
import { ImageWithFallback } from "@/components/ui/image-with-fallback";

function truncate(str: string, length = 140) {
  if (!str) return "";
  if (str.length <= length) return str;
  return str.slice(0, length) + "...";
}

export function HeroSliderSection({
  posts,
  appName,
  upcomingEvents = [],
}: {
  posts: Post[];
  appName: string;
  upcomingEvents?: EventListItem[];
}) {
  const slides = useMemo(() => posts.slice(0, 4), [posts]);
  const [index, setIndex] = useState(0);
  const tickerItems = useMemo(() => upcomingEvents.map((event) => {
    const dateLabel = event.event_start
      ? new Date(event.event_start).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })
      : "A confirmer";
    const placeLabel = event.online
      ? "En ligne"
      : [event.city, event.venue].filter(Boolean).join(" • ") || "Lieu a confirmer";

    return {
      id: String(event.id),
      href: `/events/${event.slug}`,
      text: `${event.title} • ${dateLabel} • ${placeLabel}`,
    };
  }), [upcomingEvents]);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => setIndex((prev) => (prev + 1) % slides.length), 4500);
    return () => clearInterval(timer);
  }, [slides.length]);

  const active = slides[index] ?? posts[0];
  if (!active) return null;

  const go = (delta: number) => {
    setIndex((prev) => {
      const next = prev + delta;
      if (next < 0) return slides.length - 1;
      return next % slides.length;
    });
  };

  return (
    <section className="relative isolate min-h-screen overflow-hidden">
      {slides.map((slide, i) => {
        const visible = i === index;

        return (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-all duration-[1200ms] ease-out ${visible ? "scale-100 opacity-100" : "scale-[1.08] opacity-0"}`}
          >
            <ImageWithFallback
              src={slide.cover_url.large}
              alt={slide.title}
              width={1600}
              height={1000}
              priority={i === 0}
              className={`h-full w-full object-cover object-center transition-transform duration-[6000ms] ease-out ${visible ? "scale-100 animate-[rg-hero-image-drift_6000ms_ease-out]" : "scale-[1.14]"}`}
            />
          </div>
        );
      })}
      <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/70 to-black/50" />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/20" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_30%,rgba(255,255,255,0.12),transparent_26%),radial-gradient(circle_at_80%_20%,rgba(120, 241, 39,0.18),transparent_28%)]" />

      <div className="relative mx-auto flex min-h-screen max-w-7xl items-end px-4 pb-20 pt-24 sm:px-8 sm:items-center sm:pb-24">
        <div key={active.id} className="max-w-3xl animate-[rg-hero-copy-rise_820ms_cubic-bezier(0.22,1,0.36,1)]">
          <p className="mb-4 inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] uppercase tracking-[0.2em] text-zinc-100 shadow-lg shadow-black/20">
            {appName}
          </p>
          <h1 className="text-4xl font-black leading-tight tracking-tight text-white drop-shadow-[0_12px_40px_rgba(0,0,0,0.34)] sm:text-5xl lg:text-6xl xl:text-7xl">
            {active.title}
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-7 text-zinc-200 sm:text-lg">{truncate(active.excerpt)}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link href="/users/sign_up" className="rounded-md bg-white px-6 py-3 text-center text-sm font-semibold text-black shadow-[0_18px_50px_rgba(255,255,255,0.2)] transition duration-300 hover:-translate-y-1 hover:bg-zinc-200 hover:shadow-[0_24px_60px_rgba(255,255,255,0.26)]">Start now</Link>
          </div>
          {tickerItems.length > 0 ? (
            <div className="mt-8 overflow-hidden rounded-full border border-white/10 bg-black/30 px-0 py-3 shadow-[0_18px_48px_rgba(0,0,0,0.24)] backdrop-blur-sm">
              <div className="flex min-w-max animate-[rg-navbar-ticker_34s_linear_infinite] items-center gap-8 whitespace-nowrap pr-8 will-change-transform">
                {[...tickerItems, ...tickerItems].map((event, tickerIndex) => (
                  <Link
                    key={`${event.id}-${tickerIndex}`}
                    href={event.href}
                    className="inline-flex items-center gap-3 px-5 text-[11px] font-semibold uppercase tracking-[0.2em] text-zinc-200 transition hover:text-white"
                  >
                    <span className="inline-flex h-2 w-2 rounded-full bg-brand-600" />
                    <span>{event.text}</span>
                  </Link>
                ))}
              </div>
            </div>
          ) : null}
          <div className="mt-6 flex items-center gap-3">
            {slides.map((slide, i) => (
              <button
                key={slide.id}
                onClick={() => setIndex(i)}
                className={`group relative h-2 overflow-hidden rounded-full transition-all duration-500 ${i === index ? "w-12 bg-white/20 shadow-[0_0_24px_rgba(255,255,255,0.18)]" : "w-3 bg-white/35 hover:bg-white/55"}`}
                aria-label={`Slide ${i + 1}`}
              >
                <span
                  className={`absolute inset-0 origin-left rounded-full bg-white ${i === index ? "animate-[rg-hero-progress_4500ms_linear]" : ""}`}
                />
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="absolute bottom-5 right-4 z-20 flex gap-2 sm:bottom-6 sm:right-8">
        <button onClick={() => go(-1)} className="rounded-full border border-white/30 bg-black/40 px-3 py-2 text-white shadow-[0_12px_30px_rgba(0,0,0,0.22)] transition duration-300 hover:-translate-y-1 hover:bg-black/60">←</button>
        <button onClick={() => go(1)} className="rounded-full border border-white/30 bg-black/40 px-3 py-2 text-white shadow-[0_12px_30px_rgba(0,0,0,0.22)] transition duration-300 hover:-translate-y-1 hover:bg-black/60">→</button>
      </div>
    </section>
  );
}
