"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { BigPlayButton, MonoLabel, formatDuration, useLecteurTheme } from "@/components/lecteur/lecteur";
import { usePlayer } from "@/components/player/player-provider";
import { NavbarSection } from "@/components/sections/navbar-section";
import { ImageWithFallback } from "@/components/ui/image-with-fallback";
import { usePreferences } from "@/components/ui/preferences-provider";
import type { Snippet } from "@/lib/api/snippet";

/** /tracks/{slug}/extrait: a few seconds of a title, then the way to the whole title. Short on purpose: it opens from a chat or a story. */
export function SnippetPage({ slug, snippet }: { slug: string; snippet: Snippet }) {
  const { locale, theme } = usePreferences();
  const isDark = theme === "dark";
  const t = useLecteurTheme(isDark);
  const fr = locale === "fr";
  const player = usePlayer();
  const audio = useRef<HTMLAudioElement>(null);
  const counted = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [failed, setFailed] = useState(false);
  const progress = Math.min(100, (time / snippet.seconds) * 100);

  const toggle = () => {
    const sound = audio.current;
    if (!sound) return;
    if (!sound.paused) return sound.pause();
    if (player.isPlaying) player.togglePlayback(); // not two sounds at once
    void sound.play().catch(() => setFailed(true));
  };
  const started = () => {
    setPlaying(true);
    if (counted.current) return;
    counted.current = true;
    // Counted as a play of the snippet, never as a listen of the title.
    void fetch(`/api/backend/tracks/${encodeURIComponent(slug)}/snippet/listen`, { method: "POST" }).catch(() => undefined);
  };

  return (
    <main className={t.page}>
      <NavbarSection />
      <section className="mx-auto max-w-6xl px-4 pb-12 pt-6 sm:px-8">
        <div className="mt-6 grid grid-cols-1 items-end gap-6 sm:grid-cols-[minmax(0,16rem)_minmax(0,1fr)] lg:grid-cols-[minmax(0,18rem)_minmax(0,1fr)] lg:gap-10">
          <ImageWithFallback src={snippet.cover} alt="" width={576} height={576} sizes="(min-width: 1024px) 18rem, 16rem" preload fetchPriority="high" className="aspect-square w-full max-w-[16rem] rounded-2xl object-cover shadow-[0_26px_70px_rgba(0,0,0,0.45)] sm:max-w-none" />
          <div className="min-w-0">
            <MonoLabel isDark={isDark}>{fr ? "Extrait" : "Snippet"} · {snippet.seconds} s</MonoLabel>
            <h1 className="mt-2 rg-title-md">{snippet.title}</h1>
            <p className="mt-3 text-sm">
              {snippet.artistUsername
                ? <Link href={`/artists/${snippet.artistUsername}`} className="font-semibold hover:underline">{snippet.artist}</Link>
                : <span className="font-semibold">{snippet.artist}</span>}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <BigPlayButton playing={playing} onClick={toggle} disabled={failed} label={playing ? "Pause" : fr ? `Écouter l’extrait de ${snippet.title}` : `Play the snippet of ${snippet.title}`} />
              <a href={snippet.fullUrl} className="inline-flex min-h-11 items-center rounded-full bg-brand-500 px-5 text-sm font-semibold text-[#0f1a00]">{fr ? "Écouter le titre en entier" : "Listen to the whole track"}</a>
              {snippet.downloadUrl ? (
                <a href={snippet.downloadUrl} download className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-5 text-sm font-semibold transition ${t.ghost}`}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4" aria-hidden="true"><path d="M12 3v12" /><path d="m7 10 5 5 5-5" /><path d="M4 20h16" /></svg>
                  {fr ? "Télécharger l’extrait" : "Download the snippet"}
                </a>
              ) : null}
            </div>
            <div className={`mt-5 grid max-w-xl grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 font-mono text-xs tabular-nums ${t.muted}`}>
              <span>{formatDuration(time) || "0:00"}</span>
              <input
                type="range" min={0} max={snippet.seconds} step={0.1} value={Math.min(time, snippet.seconds)}
                onChange={(event) => { const to = Number(event.target.value); setTime(to); if (audio.current) audio.current.currentTime = to; }}
                aria-label={fr ? "Position dans l’extrait" : "Position in the snippet"}
                className="rg-range w-full cursor-pointer bg-transparent outline-none"
                style={{ ["--rg-range-fill" as string]: `${progress}%` }}
              />
              <span>{formatDuration(snippet.seconds)}</span>
            </div>
            <p role={failed ? "alert" : undefined} className={`mt-4 max-w-xl text-sm ${t.muted}`}>
              {failed
                ? (fr ? "L’extrait ne peut pas être lu ici. Écoute le titre en entier." : "The snippet cannot be played here. Listen to the whole track.")
                : (fr ? `Tu écoutes ${snippet.seconds} secondes de ce titre. La suite est sur Rap Gospel.` : `You are hearing ${snippet.seconds} seconds of this track. The rest is on Rap Gospel.`)}
            </p>
          </div>
        </div>
      </section>
      <audio ref={audio} src={snippet.audioUrl} preload="metadata" onPlay={started} onPause={() => setPlaying(false)} onEnded={() => setTime(0)} onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)} onError={() => setFailed(true)} />
    </main>
  );
}
