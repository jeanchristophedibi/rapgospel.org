"use client";

import { useEffect, useRef } from "react";

import { currentLine, type LyricsLine } from "@/lib/lyrics-line";

export type { LyricsLine };

/** Lyrics that follow the sound: the line being sung lights up and stays in view inside the box; a tap on a line goes there. */
export function SyncedLyrics({ lines, time, live, isDark, onSeek }: {
  lines: LyricsLine[]; time: number; live: boolean; isDark: boolean; onSeek: (seconds: number) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const active = live ? currentLine(lines, time) : -1;

  useEffect(() => {
    const el = box.current;
    const line = el?.querySelector<HTMLElement>(`[data-line="${active}"]`);
    if (!el || !line) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ top: line.offsetTop - el.clientHeight / 2 + line.clientHeight / 2, behavior: still ? "auto" : "smooth" });
  }, [active]);

  return (
    <div ref={box} className="relative mt-4 max-h-[26rem] max-w-prose overflow-y-auto overscroll-contain pr-2 text-lg leading-8">
      {lines.map((line, i) => !line.text ? <div key={i} className="h-6" aria-hidden="true" /> : (
        <p key={i} data-line={i} aria-current={i === active ? "true" : undefined}
          className={`transition-colors duration-200 ${i === active ? "font-semibold text-brand-500" : live && active >= 0 ? (isDark ? "text-zinc-500" : "text-stone-400") : ""}`}>
          {line.t !== null ? (
            <button type="button" onClick={() => onSeek(line.t as number)} className="w-full rounded-md text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-500">{line.text}</button>
          ) : line.text}
        </p>
      ))}
    </div>
  );
}
