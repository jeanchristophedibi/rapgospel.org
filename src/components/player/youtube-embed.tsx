"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import type { SpotifyEmbedHandle } from "@/components/player/spotify-embed";

// YouTube IFrame Player API: https://developers.google.com/youtube/iframe_api_reference
type YTPlayer = {
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  loadVideoById: (id: string) => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  destroy: () => void;
};
type YTNamespace = {
  Player: new (el: HTMLElement, options: Record<string, unknown>) => YTPlayer;
  PlayerState: { ENDED: number; PLAYING: number; PAUSED: number; BUFFERING: number; CUED: number };
};

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
    __rgYouTubeApi?: Promise<YTNamespace>;
  }
}

function loadApi(): Promise<YTNamespace> {
  if (!window.__rgYouTubeApi) {
    window.__rgYouTubeApi = new Promise((resolve) => {
      if (window.YT?.Player) { resolve(window.YT); return; }
      window.onYouTubeIframeAPIReady = () => resolve(window.YT as YTNamespace);
      const script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      document.body.appendChild(script);
    });
  }
  return window.__rgYouTubeApi;
}

export function youtubeIdFromEmbedUrl(url: string | null | undefined) {
  return url?.match(/youtube(?:-nocookie)?\.com\/embed\/([\w-]{11})/)?.[1] ?? null;
}

type Props = {
  videoId: string;
  playing: boolean;
  onPlayingChange: (playing: boolean) => void;
  onProgress: (positionMs: number, durationMs: number) => void;
  takeResume: () => number;
  // Return true when the caller keeps playing (next track or repeat).
  onEnded?: () => boolean | void;
  // The video cannot be played here: removed, private, blocked in the visitor's country or not allowed on other sites.
  onUnavailable?: () => void;
};

// Same contract as SpotifyEmbed, so the player drives both the same way.
export const YouTubeEmbed = forwardRef<SpotifyEmbedHandle, Props>(function YouTubeEmbed({ videoId, playing, onPlayingChange, onProgress, takeResume, onEnded, onUnavailable }, ref) {
  const hostRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YTPlayer | null>(null);
  const readyRef = useRef(false);
  const loadedIdRef = useRef(videoId);
  const startedRef = useRef(false); // this video has played: before that, "paused" is about the one it replaces
  const playingRef = useRef(playing);
  const callbacksRef = useRef({ onPlayingChange, onProgress, takeResume, onEnded, onUnavailable });
  playingRef.current = playing;
  callbacksRef.current = { onPlayingChange, onProgress, takeResume, onEnded, onUnavailable };

  useImperativeHandle(ref, () => ({
    seek: (seconds) => playerRef.current?.seekTo(seconds, true),
    restart: () => { playerRef.current?.seekTo(0, true); playerRef.current?.playVideo(); },
  }), []);

  useEffect(() => {
    let cancelled = false;
    const host = hostRef.current;
    if (!host) return;
    const target = document.createElement("div");
    host.appendChild(target);
    let ticker: ReturnType<typeof setInterval> | null = null;

    void loadApi().then((YT) => {
      if (cancelled) return;
      playerRef.current = new YT.Player(target, {
        videoId,
        host: "https://www.youtube-nocookie.com",
        width: "100%",
        height: "100%",
        playerVars: { autoplay: playingRef.current ? 1 : 0, start: Math.floor(callbacksRef.current.takeResume()), playsinline: 1, rel: 0, modestbranding: 1 },
        events: {
          onReady: () => {
            readyRef.current = true;
            if (playingRef.current) playerRef.current?.playVideo();
          },
          // 100: not found or private, 101 and 150: its owner does not allow it outside YouTube (or not in this country).
          onError: (event: { data: number }) => {
            if ([100, 101, 150].includes(event.data)) callbacksRef.current.onUnavailable?.();
          },
          // Phones may refuse a video nobody tapped, such as the next one of a list.
          onAutoplayBlocked: () => { if (playingRef.current) callbacksRef.current.onPlayingChange(false); },
          onStateChange: (event: { data: number }) => {
            const state = event.data;
            if (state === YT.PlayerState.PLAYING) startedRef.current = true;
            if (state === YT.PlayerState.ENDED) {
              const continued = callbacksRef.current.onEnded?.() === true;
              if (!continued && playingRef.current) callbacksRef.current.onPlayingChange(false);
              return;
            }
            if (state === YT.PlayerState.PLAYING && !playingRef.current) callbacksRef.current.onPlayingChange(true);
            if (state === YT.PlayerState.PAUSED && startedRef.current && playingRef.current) callbacksRef.current.onPlayingChange(false);
          },
        },
      });
      ticker = setInterval(() => {
        const player = playerRef.current;
        if (!player || !readyRef.current) return;
        const duration = player.getDuration?.() ?? 0;
        if (duration > 0) callbacksRef.current.onProgress((player.getCurrentTime?.() ?? 0) * 1000, duration * 1000);
      }, 500);
    });

    return () => {
      cancelled = true;
      if (ticker) clearInterval(ticker);
      playerRef.current?.destroy();
      playerRef.current = null;
      readyRef.current = false;
      host.replaceChildren();
    };
    // Created once per mount; videoId and playing changes are handled below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const player = playerRef.current;
    if (!player || !readyRef.current || loadedIdRef.current === videoId) return;
    loadedIdRef.current = videoId;
    startedRef.current = false;
    player.loadVideoById(videoId);
    if (!playingRef.current) player.pauseVideo();
  }, [videoId]);

  useEffect(() => {
    const player = playerRef.current;
    if (!player || !readyRef.current) return;
    if (playing) player.playVideo();
    else player.pauseVideo();
  }, [playing]);

  return <div ref={hostRef} className="aspect-video w-full [&>iframe]:h-full [&>iframe]:w-full" />;
});
