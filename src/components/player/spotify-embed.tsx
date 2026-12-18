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

export function spotifyUriFromEmbedUrl(url: string | null | undefined) {
  const match = url?.match(/open\.spotify\.com\/embed\/(track|episode|album|playlist)\/([A-Za-z0-9]+)/);
  return match ? `spotify:${match[1]}:${match[2]}` : null;
}

export type SpotifyEmbedHandle = { seek: (seconds: number) => void };

type Props = {
  uri: string;
  playing: boolean;
  // Called when Spotify's own state differs from ours (user pressed the Spotify button, autoplay was blocked, track ended).
  onPlayingChange: (playing: boolean) => void;
  onProgress: (positionMs: number, durationMs: number) => void;
  // Spotify stopped at the end of the track (for visitors without Spotify, the end of the 30 s preview).
  onEnded?: () => void;
};

// Commands we send take a moment to show up in playback_update: ignore the stale updates in between.
const COMMAND_GRACE_MS = 1500;

export const SpotifyEmbed = forwardRef<SpotifyEmbedHandle, Props>(function SpotifyEmbed({ uri, playing, onPlayingChange, onProgress, onEnded }, ref) {
  const hostRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<EmbedController | null>(null);
  const loadedUriRef = useRef<string | null>(null);
  const lastCommandRef = useRef(0);
  const playingRef = useRef(playing);
  const callbacksRef = useRef({ onPlayingChange, onProgress, onEnded });
  playingRef.current = playing;
  callbacksRef.current = { onPlayingChange, onProgress, onEnded };

  useImperativeHandle(ref, () => ({
    seek: (seconds) => {
      lastCommandRef.current = Date.now();
      controllerRef.current?.seek(seconds);
    },
  }), []);

  useEffect(() => {
    let cancelled = false;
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
          callbacksRef.current.onProgress(data.position, data.duration);
          if (data.isPaused && data.duration > 0 && data.position >= data.duration - 1000) callbacksRef.current.onEnded?.();
          if (Date.now() - lastCommandRef.current < COMMAND_GRACE_MS || data.isBuffering) return;
          const spotifyPlaying = !data.isPaused;
          if (spotifyPlaying !== playingRef.current) callbacksRef.current.onPlayingChange(spotifyPlaying);
        });
      });
    });

    return () => {
      cancelled = true;
      // Unmounting stops Spotify's audio: tell the app so its play button does not keep showing "playing".
      if (playingRef.current) callbacksRef.current.onPlayingChange(false);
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
    controller.loadUri(uri);
    if (playingRef.current) controller.play();
  }, [uri]);

  useEffect(() => {
    const controller = controllerRef.current;
    if (!controller) return;
    lastCommandRef.current = Date.now();
    if (playing) controller.resume();
    else controller.pause();
  }, [playing]);

  return <div ref={hostRef} className="min-h-[80px] w-full" />;
});
