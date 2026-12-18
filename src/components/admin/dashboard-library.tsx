"use client";

import Image from "next/image";
import Link from "next/link";

type DashboardProfile = "user" | "artist" | "organizer";
type TrackItem = { id: number | string; slug: string; cover_url: { small: string }; title: string; user: { username: string } };
type EventItem = { id: number | string; slug: string; cover_url: { small: string }; title: string; online: boolean };

type ActiveMode = { purchases: string; openStore: string; tickets: string; reviewEvents: string };
type Labels = { downloaded: string; available: string; live: string; ticket: string };

type Props = {
  isDark: boolean;
  locale: string;
  dashboardProfile: DashboardProfile;
  primaryItems: TrackItem[];
  secondaryItems: EventItem[];
  primaryLink: string;
  secondaryLink: string;
  activeMode: ActiveMode;
  labels: Labels;
};

function ArrowRightIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-3.5 w-3.5">
      <path d="M5 12h14" /><path d="m12 5 7 7-7 7" />
    </svg>
  );
}

export function DashboardLibrary({ isDark, locale, dashboardProfile, primaryItems, secondaryItems, primaryLink, secondaryLink, activeMode, labels }: Props) {
  const card = isDark
    ? "rounded-[1.75rem] border border-white/10 bg-zinc-950/85 p-6"
    : "rounded-[1.75rem] border border-stone-200 bg-white p-6";
  const innerCard = isDark
    ? "rounded-[1.25rem] border border-white/10 bg-black/35 p-4"
    : "rounded-[1.25rem] border border-stone-200 bg-stone-50 p-4";
  const subLabel = isDark
    ? "text-xs uppercase tracking-[0.18em] text-zinc-500"
    : "text-xs uppercase tracking-[0.18em] text-stone-400";
  const muted = isDark ? "text-zinc-400" : "text-stone-500";
  const mutedSm = isDark ? "text-zinc-500" : "text-stone-400";
  const linkClass = `flex items-center gap-1 text-sm transition ${isDark ? "text-zinc-400 hover:text-white" : "text-stone-500 hover:text-stone-950"}`;
  const eventBadge = isDark
    ? "rounded-full border border-white/15 bg-white/8 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-zinc-300"
    : "rounded-full border border-stone-300 bg-stone-100 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-stone-600";

  return (
    <div className="grid gap-6 xl:grid-cols-2">
      {/* Primary — tracks / events to manage */}
      <section className={card}>
        <div className="flex items-center justify-between">
          <div>
            <p className={subLabel}>Library</p>
            <h3 className="mt-2 text-xl font-black tracking-tight">{activeMode.purchases}</h3>
          </div>
          <Link href={primaryLink} className={linkClass}>
            {activeMode.openStore} <ArrowRightIcon />
          </Link>
        </div>
        <div className="mt-6 space-y-2.5">
          {primaryItems.map((track, index) => (
            <Link
              key={track.id}
              href={`/tracks/${track.slug}`}
              className={`flex items-center gap-3.5 rounded-2xl transition ${innerCard} hover:border-white/25`}
            >
              <Image src={track.cover_url.small} alt={track.title} width={48} height={48} className="h-12 w-12 shrink-0 rounded-xl object-cover" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{track.title}</p>
                <p className={`truncate text-xs ${mutedSm}`}>{track.user.username}</p>
              </div>
              <span className={`text-xs ${muted}`}>
                {dashboardProfile === "artist"
                  ? index % 2 === 0 ? "Draft" : "Ready"
                  : index % 2 === 0 ? labels.downloaded : labels.available}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Secondary — events / tickets */}
      <section className={card}>
        <div className="flex items-center justify-between">
          <div>
            <p className={subLabel}>Events</p>
            <h3 className="mt-2 text-xl font-black tracking-tight">{activeMode.tickets}</h3>
          </div>
          <Link href={secondaryLink} className={linkClass}>
            {activeMode.reviewEvents} <ArrowRightIcon />
          </Link>
        </div>
        <div className="mt-6 space-y-2.5">
          {secondaryItems.map((event, index) => (
            <Link
              key={event.id}
              href={`/events/${event.slug}`}
              className={`flex items-center gap-3.5 rounded-2xl transition ${innerCard} hover:border-white/25`}
            >
              <Image src={event.cover_url.small} alt={event.title} width={48} height={48} className="h-12 w-12 shrink-0 rounded-xl object-cover" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{event.title}</p>
                <p className={`truncate text-xs ${mutedSm}`}>
                  {dashboardProfile === "organizer" ? `Capacity ${120 + index * 30}` : event.online ? labels.live : "Paid"}
                </p>
              </div>
              <span className={eventBadge}>
                {dashboardProfile === "artist" ? "Release" : event.online ? labels.live : labels.ticket}
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
