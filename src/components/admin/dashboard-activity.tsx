"use client";

import Image from "next/image";
import Link from "next/link";

type DashboardProfile = "user" | "artist" | "organizer";
type ArtistItem = { id: number | string; username: string; avatar_url: { small: string }; followers_count: number };
type NotificationItem = { id: number; text: string };

type Labels = { notifications: string; attentionTitle: string; following: string; followers: string };

type Props = {
  isDark: boolean;
  dashboardProfile: DashboardProfile;
  followingTitle: string;
  notifications: NotificationItem[];
  artists: ArtistItem[];
  labels: Labels;
};

function ArrowRightIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-3.5 w-3.5">
      <path d="M5 12h14" /><path d="m12 5 7 7-7 7" />
    </svg>
  );
}

function BellIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  );
}

export function DashboardActivity({ isDark, dashboardProfile, followingTitle, notifications, artists, labels }: Props) {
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

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)]">
      {/* Notifications */}
      <section className={card}>
        <div className="flex items-center gap-2">
          <BellIcon />
          <p className={subLabel}>{labels.notifications}</p>
        </div>
        <h3 className="mt-2 text-xl font-black tracking-tight">{labels.attentionTitle}</h3>
        <div className="mt-6 space-y-2.5">
          {notifications.map((n) => (
            <div key={n.id} className={`flex items-start gap-3 ${innerCard}`}>
              <span className={isDark ? "mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-white/60" : "mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-stone-400"} />
              <p className={`text-sm leading-6 ${muted}`}>{n.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Following / Audience */}
      <section className={card}>
        <p className={subLabel}>{labels.following}</p>
        <h3 className="mt-2 text-xl font-black tracking-tight">{followingTitle}</h3>
        <div className="mt-6 space-y-2.5">
          {artists.map((artist) => (
            <Link
              key={artist.id}
              href={`/${artist.username}`}
              className={`flex items-center gap-3 rounded-2xl transition ${innerCard} hover:border-white/25`}
            >
              <Image src={artist.avatar_url.small} alt={artist.username} width={40} height={40} className="h-10 w-10 shrink-0 rounded-full object-cover" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{artist.username}</p>
                <p className={`truncate text-xs ${mutedSm}`}>
                  {dashboardProfile === "organizer"
                    ? "Host candidate"
                    : `${artist.followers_count.toLocaleString("en-US")} ${labels.followers}`}
                </p>
              </div>
              <ArrowRightIcon />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
