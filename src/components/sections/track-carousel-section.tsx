import Link from "next/link";
import type { Track } from "@/data/home-data";
import { ImageWithFallback } from "@/components/ui/image-with-fallback";
import { usePreferences } from "@/components/ui/preferences-provider";
import { getTrackSourceLabel } from "@/lib/track-playback";

export function TrackCarouselSection({
  title,
  subtitle,
  data,
  currentTrackId,
  isPlaying,
  onToggleTrack,
}: {
  title: string;
  subtitle: string;
  data: Track[];
  currentTrackId: Track["id"] | null;
  isPlaying: boolean;
  onToggleTrack: (track: Track) => void;
}) {
  const { locale, theme } = usePreferences();
  const isDark = theme === "dark";
  const seeAllLabel = locale === "fr" ? "Voir tout" : "See All";
  const playLabel = locale === "fr" ? "Lire" : "Play";
  const pauseLabel = locale === "fr" ? "Pause" : "Pause";
  return (
    <section className="px-4 sm:px-8 py-12 bg-background">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div className="space-y-2">
            <h2 className="text-4xl md:text-6xl font-black tracking-tighter text-foreground">{title}</h2>
            <p className="text-lg text-muted-foreground">{subtitle}</p>
          </div>
          <Link href="/tracks" className="group border border-border text-foreground hover:bg-foreground hover:text-background transition-all duration-300 rounded-md px-5 py-2.5 text-sm">{seeAllLabel}</Link>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {data.map((track) => {
            const active = currentTrackId === track.id && isPlaying;
            return (
              <article
                key={track.id}
                className={`group flex items-center gap-3 rounded-2xl border p-3 transition ${
                  active
                    ? isDark
                      ? "border-white/40 bg-zinc-900"
                      : "border-stone-400 bg-stone-100"
                    : isDark
                      ? "border-white/10 bg-black hover:border-white/25"
                      : "border-stone-200 bg-white hover:border-stone-400"
                }`}
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl">
                    <ImageWithFallback src={track.cover_url.medium} alt={track.title} fill className="object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/tracks/${track.slug}`}
                      className={isDark ? "block truncate text-sm font-semibold text-white transition hover:text-zinc-200" : "block truncate text-sm font-semibold text-stone-950 transition hover:text-stone-700"}
                    >
                      {track.title}
                    </Link>
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <p className={isDark ? "truncate text-xs text-zinc-400" : "truncate text-xs text-stone-500"}>{track.user.username}</p>
                      <span className={isDark ? "inline-flex w-fit shrink-0 rounded-full border border-white/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-300" : "inline-flex w-fit shrink-0 rounded-full border border-stone-200 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-600"}>
                        {getTrackSourceLabel(track, locale)}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="ml-auto flex shrink-0 items-center gap-2 self-stretch">
                  <button
                    type="button"
                    onClick={() => onToggleTrack(track)}
                    aria-label={`${active ? pauseLabel : playLabel} ${track.title}`}
                    className={isDark ? "inline-flex min-w-16 items-center justify-center self-center rounded-full border border-white/20 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-white transition hover:border-white/35 hover:bg-white/5" : "inline-flex min-w-16 items-center justify-center self-center rounded-full border border-stone-300 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-950 transition hover:border-stone-500 hover:bg-stone-100"}
                  >
                    {active ? pauseLabel : playLabel}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
