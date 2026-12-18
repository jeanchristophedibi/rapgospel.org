"use client";

import { useEffect, useRef, useState } from "react";

const BARS = 96;
const DURATION = 192; // seconds, matches the displayed length

// shortcut: decorative preview, no audio source; wire to the player provider when the featured track is real.
const heights = (() => {
  let s = 7;
  return Array.from({ length: BARS }, (_, i) => {
    s = (s * 9301 + 49297) % 233280;
    return 0.18 + ((0.82 * Math.pow(Math.abs(Math.sin(i / 7.3) * 0.6 + (s / 233280) * 0.7), 1.1)) % 1);
  });
})();

export function Wave() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [progress, setProgress] = useState(0.34);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const c = canvas.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    const bw = c.width / BARS;
    ctx.clearRect(0, 0, c.width, c.height);
    heights.forEach((h, i) => {
      const bh = Math.max(8, h * c.height);
      ctx.fillStyle = i / BARS < progress ? "#78F127" : "#4a4a4a";
      ctx.fillRect(i * bw + 2, (c.height - bh) / 2, bw - 5, bh);
    });
  }, [progress]);

  useEffect(() => {
    if (!playing) return;
    let last = 0;
    let raf = 0;
    const tick = (ts: number) => {
      setProgress((p) => {
        const next = p + (last ? (ts - last) / 1000 / DURATION : 0);
        if (next >= 1) {
          setPlaying(false);
          return 0;
        }
        return next;
      });
      last = ts;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const t = Math.floor(progress * DURATION);
  return (
    <>
      <div className="top-row">
        <button className="play" aria-label={playing ? "Pause" : "Lecture"} aria-pressed={playing} onClick={() => setPlaying((v) => !v)}>
          <svg className="tri" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z" /></svg>
          <svg className="pause" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4.5h4v15H6zM14 4.5h4v15h-4z" /></svg>
        </button>
        <div>
          <h3 className="disp">Hymne Rap Gospel</h3>
          <p className="by">Rap Gospel</p>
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
            const r = e.currentTarget.getBoundingClientRect();
            setProgress((e.clientX - r.left) / r.width);
          }}
        />
        <div className="time mono"><span>{Math.floor(t / 60)}:{String(t % 60).padStart(2, "0")}</span><span>3:12</span></div>
      </div>
    </>
  );
}
