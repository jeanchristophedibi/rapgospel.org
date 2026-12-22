"use client";

import { useEffect, useRef } from "react";
import { usePlayer } from "@/components/player/player-provider";
import type { Track } from "@/data/home-data";

const BARS = 96;

// shortcut: the bars are drawn, not measured from the sound; compute real peaks at upload if that starts to matter.
export const heights = (() => {
  let s = 7;
  return Array.from({ length: BARS }, (_, i) => {
    s = (s * 9301 + 49297) % 233280;
    return 0.18 + ((0.82 * Math.pow(Math.abs(Math.sin(i / 7.3) * 0.6 + (s / 233280) * 0.7), 1.1)) % 1);
  });
})();

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

/** Large player of one track. The sound itself comes from the site's player, so it goes on from page to page. */
export function Wave({ track }: { track: Track }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const player = usePlayer();
  const current = player.currentTrackId === track.id;
  const playing = current && player.isPlaying;
  const progress = current ? player.progress / 100 : 0;
  const duration = (current && player.duration) || track.duration;

  useEffect(() => {
    const c = canvas.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    const bw = c.width / BARS;
    ctx.clearRect(0, 0, c.width, c.height);
    heights.forEach((h, i) => {
      const bh = Math.max(8, h * c.height);
      ctx.fillStyle = i / BARS < progress ? "#A4EE22" : "#4a4a4a";
      ctx.fillRect(i * bw + 2, (c.height - bh) / 2, bw - 5, bh);
    });
  }, [progress]);

  return (
    <>
      <div className="top-row">
        <button className="play" aria-label={`${playing ? "Pause" : "Lire"} ${track.title}`} aria-pressed={playing} onClick={() => player.toggleTrack(track)}>
          <svg className="tri" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z" /></svg>
          <svg className="pause" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4.5h4v15H6zM14 4.5h4v15h-4z" /></svg>
        </button>
        <div>
          <h3 className="disp">{track.title}</h3>
          <p className="by">{track.user.full_name || track.user.username}</p>
        </div>
      </div>
      <div>
        <canvas
          ref={canvas}
          id="wave"
          width={1200}
          height={192}
          role="img"
          aria-label="Forme d'onde du morceau"
          onClick={(e) => {
            if (!current) return player.toggleTrack(track);
            const r = e.currentTarget.getBoundingClientRect();
            player.seek(((e.clientX - r.left) / r.width) * 100);
          }}
        />
        <div className="time mono"><span>{clock(current ? player.currentTime : 0)}</span><span>{duration ? clock(duration) : ""}</span></div>
      </div>
    </>
  );
}
