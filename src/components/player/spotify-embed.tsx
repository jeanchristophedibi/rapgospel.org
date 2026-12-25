"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";

// Spotify iFrame API: https://developer.spotify.com/documentation/embeds/references/iframe-api
type PlaybackUpdate = { isPaused: boolean; isBuffering?: boolean; position: number; duration: number };
type EmbedController = {
  loadUri: (uri: string) => void;
  play: () => void;
  resume: () => void;
  pause: () => void;
  seek: (seconds: number) => void;
  destroy: () => void;
  addListener: (event: "ready" | "playback_update", cb: (e: { data: PlaybackUpdate }) => void) => void;
};
type IFrameAPI = {
  createController: (el: HTMLElement, options: { uri: string; width?: string | number; height?: string | number }, cb: (c: EmbedController) => void) => void;
};

declare global {
  interface Window {
    onSpotifyIframeApiReady?: (api: IFrameAPI) => void;
    __rgSpotifyApi?: Promise<IFrameAPI>;
  }
}

function loadApi(): Promise<IFrameAPI> {
  if (!window.__rgSpotifyApi) {
    window.__rgSpotifyApi = new Promise((resolve) => {
      window.onSpotifyIframeApiReady = resolve;
      const script = document.createElement("script");
      script.src = "https://open.spotify.com/embed/iframe-api/v1";
      script.async = true;
      document.body.appendChild(script);
    });
  }
  return window.__rgSpotifyApi;
}

/** Fetches Spotify's iFrame API ahead of the first play, so the click only has to build the iframe. */
export function warmSpotifyApi() {
  if (typeof window !== "undefined") void loadApi();
}

export function spotifyUriFromEmbedUrl(url: string | null | undefined) {
  const match = url?.match(/open\.spotify\.com\/embed\/(track|episode|album|playlist)\/([A-Za-z0-9]+)/);
  return match ? `spotify:${match[1]}:${match[2]}` : null;
}

export type SpotifyEmbedHandle = { seek: (seconds: number) => void; restart: () => void };

type Props = {
  uri: string;
  playing: boolean;
  // Called when Spotify's own state differs from ours (user pressed the Spotify button, autoplay was blocked, track ended).
  onPlayingChange: (playing: boolean) => void;
  onProgress: (positionMs: number, durationMs: number) => void;
  // Seconds to start from after a reload, given once.
  takeResume: () => number;
  // Spotify stopped at the end of the track (for visitors without Spotify, the end of the 30 s preview).
  // Return true when the caller keeps playing (next track or repeat): playback is then not marked as stopped.
  onEnded?: () => boolean | void;
};

// Commands we send take a moment to show up in playback_update: ignore the stale updates in between.
const COMMAND_GRACE_MS = 1500;
// Spotify can go silent: frame not loaded, next title refused by the phone, updates cut before the end. Without news, it is not playing.
const START_MS = 15_000; // for a title to start
const SILENCE_MS = 3000; // past the moment an extract must be over

export const SpotifyEmbed = forwardRef<SpotifyEmbedHandle, Props>(function SpotifyEmbed({ uri, playing, onPlayingChange, onProgress, takeResume, onEnded }, ref) {
  const hostRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<EmbedController | null>(null);
  const loadedUriRef = useRef<string | null>(null);
  const lastCommandRef = useRef(0);
  const endTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastPositionRef = useRef(-1);
  const endedRef = useRef(false);
  const silenceRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const without = (ms: number, then: () => void) => {
    clearTimeout(silenceRef.current);
    silenceRef.current = setTimeout(() => { if (playingRef.current) then(); }, ms);
  };
  const stopped = () => callbacksRef.current.onPlayingChange(false);
  const endPlayback = () => {
    endTimerRef.current = null;
    endedRef.current = true;
    without(START_MS, stopped);
    const continued = callbacksRef.current.onEnded?.() === true;
    if (!continued && playingRef.current) callbacksRef.current.onPlayingChange(false);
  };
  const playingRef = useRef(playing);
  const callbacksRef = useRef({ onPlayingChange, onProgress, takeResume, onEnded });
  playingRef.current = playing;
  callbacksRef.current = { onPlayingChange, onProgress, takeResume, onEnded };

  useImperativeHandle(ref, () => ({
    seek: (seconds) => {
      lastCommandRef.current = Date.now();
      controllerRef.current?.seek(seconds);
    },
    restart: () => {
      lastCommandRef.current = Date.now();
      endedRef.current = false;
      controllerRef.current?.seek(0);
      controllerRef.current?.resume();
    },
  }), []);

  const mountedRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    mountedRef.current = true;
    const host = hostRef.current;
    if (!host) return;
    const target = document.createElement("div");
    host.appendChild(target);

    void loadApi().then((api) => {
      if (cancelled) return;
      api.createController(target, { uri, width: "100%", height: 80 }, (controller) => {
        if (cancelled) { controller.destroy(); return; }
        controllerRef.current = controller;
        loadedUriRef.current = uri;
        controller.addListener("ready", () => {
          if (playingRef.current) {
            lastCommandRef.current = Date.now();
            controller.play();
          }
        });
        controller.addListener("playback_update", ({ data }) => {
          // Spotify only accepts a position once it plays.
          const resume = data.isPaused || data.isBuffering ? 0 : callbacksRef.current.takeResume();
          if (resume > 0) {
            lastCommandRef.current = Date.now();
            controller.seek(resume);
            return;
          }
          callbacksRef.current.onProgress(data.position, data.duration);
          if (endTimerRef.current) { clearTimeout(endTimerRef.current); endTimerRef.current = null; }
          // At the end of a preview Spotify shows its upsell and may stop sending updates without ever
          // reporting "paused": treat reaching the end as the end, after the remaining time has elapsed.
          const stalled = data.position === lastPositionRef.current;
          lastPositionRef.current = data.position;
          if (data.duration > 0 && data.position >= data.duration - 1500) {
            // Repeated updates at the same position near the end mean playback is over: no need to wait.
            const delay = stalled ? 0 : Math.max(0, data.duration - data.position) + 600;
            endTimerRef.current = setTimeout(endPlayback, delay);
          } else if (data.position > 0 && !data.isPaused && !endedRef.current) without(data.duration - data.position + SILENCE_MS, endPlayback);
          // Once ended, Spotify may keep reporting "playing" behind its upsell: only a new command from us resumes.
          if (endedRef.current || Date.now() - lastCommandRef.current < COMMAND_GRACE_MS || data.isBuffering) return;
          const spotifyPlaying = !data.isPaused;
          if (spotifyPlaying !== playingRef.current) callbacksRef.current.onPlayingChange(spotifyPlaying);
        });
      });
    });

    return () => {
      cancelled = true;
      if (endTimerRef.current) clearTimeout(endTimerRef.current);
      // Unmounting stops Spotify's audio: tell the app so its play button does not keep showing "playing".
      mountedRef.current = false;
      // React dev remounts effects at once: only a real unmount (still unmounted a tick later) reports "stopped".
      if (playingRef.current) setTimeout(() => { if (!mountedRef.current) callbacksRef.current.onPlayingChange(false); }, 0);
      controllerRef.current?.destroy();
      controllerRef.current = null;
      loadedUriRef.current = null;
      host.replaceChildren();
    };
    // The controller is created once per mount; uri and playing changes are handled below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const controller = controllerRef.current;
    if (!controller || loadedUriRef.current === uri) return;
    loadedUriRef.current = uri;
    lastCommandRef.current = Date.now();
    endedRef.current = false;
    controller.loadUri(uri);
    if (playingRef.current) controller.play();
  }, [uri]);

  useEffect(() => {
    const controller = controllerRef.current;
    if (!controller) return;
    lastCommandRef.current = Date.now();
    if (playing) {
      // Replaying after the end restarts from the beginning.
      if (endedRef.current) { endedRef.current = false; controller.seek(0); }
      controller.resume();
    } else controller.pause();
  }, [playing]);

  useEffect(() => {
    if (!playing) return;
    without(START_MS, stopped);
    return () => clearTimeout(silenceRef.current);
  }, [uri, playing]);

  return <div ref={hostRef} className="min-h-[80px] w-full" />;
});
