"use client";

import type { ArtistPlatformLink } from "@/lib/api/artists";

const PLATFORM_MARKS: Record<string, string> = {
  spotify: "SP",
  apple_music: "AM",
  youtube: "YT",
  deezer: "DZ",
  audiomack: "AU",
  boomplay: "BP",
  soundcloud: "SC",
  store: "ST",
  beatstore: "BS",
  press: "PR",
  instagram: "IG",
  facebook: "FB",
  tiktok: "TK",
  x: "X",
  website: "WB",
};

export function platformMark(platform: string) {
  return PLATFORM_MARKS[platform.toLowerCase()] ?? platform.slice(0, 2).toUpperCase();
}

export function PlatformLinksBlock({
  links,
  title,
  emptyLabel,
  visitLabel,
  isDark,
  compact = false,
}: {
  links: ArtistPlatformLink[];
  title: string;
  emptyLabel: string;
  visitLabel: string;
  isDark: boolean;
  compact?: boolean;
}) {
  return (
    <section className={isDark ? "rounded-[2rem] border border-white/10 bg-zinc-950/85 p-6" : "rounded-[2rem] border border-stone-300 bg-white p-6"}>
      <h3 className={compact ? "text-base font-semibold" : "text-lg font-semibold"}>{title}</h3>
      <div className="mt-4 space-y-3">
        {links.length > 0 ? links.map((link) => (
          <a
            key={`${link.platform}-${link.url}`}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className={isDark ? "flex items-start gap-3 rounded-xl border border-white/10 bg-black/35 p-3 transition hover:border-white/20 sm:items-center" : "flex items-start gap-3 rounded-xl border border-stone-300 bg-stone-50 p-3 transition hover:border-stone-500 sm:items-center"}
          >
            <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border text-xs font-black ${isDark ? "border-white/15 bg-white/8 text-zinc-100" : "border-stone-300 bg-white text-stone-700"}`}>
              {platformMark(link.platform)}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-semibold">{link.label}</p>
                {link.is_featured ? (
                  <span className={isDark ? "rounded-full border border-brand-600/30 bg-brand-600/10 px-2 py-0.5 text-[10px] uppercase tracking-[0.18em] text-brand-200" : "rounded-full border border-brand-600/20 bg-brand-600/8 px-2 py-0.5 text-[10px] uppercase tracking-[0.18em] text-brand-700"}>
                    Featured
                  </span>
                ) : null}
              </div>
              <p className={isDark ? "truncate text-xs text-zinc-400" : "truncate text-xs text-stone-600"}>{link.url}</p>
            </div>
            <span className={isDark ? "mt-1 shrink-0 text-xs font-semibold text-zinc-400 sm:mt-0" : "mt-1 shrink-0 text-xs font-semibold text-stone-500 sm:mt-0"}>{visitLabel} →</span>
          </a>
        )) : (
          <div className={isDark ? "rounded-xl border border-dashed border-white/10 bg-black/35 p-4 text-sm text-zinc-400" : "rounded-xl border border-dashed border-stone-300 bg-stone-50 p-4 text-sm text-stone-600"}>
            {emptyLabel}
          </div>
        )}
      </div>
    </section>
  );
}
