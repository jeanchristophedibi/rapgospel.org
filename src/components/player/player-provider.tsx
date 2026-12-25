"use client";

import { warmSpotifyApi } from "@/components/player/spotify-embed";
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { usePathname } from "next/navigation";
import type { Track } from "@/data/home-data";
import dynamic from "next/dynamic";
import { fetchPlayerBootstrap, sendTrackListen } from "@/lib/api/social-dashboard";
import { EMBED_LISTEN_SECONDS, type EmbedHeard, heardAfter, nothingHeard } from "@/lib/embed-listen";
import { isExternalTrack, openTrackRedirect } from "@/lib/track-playback";

// The player bar and the Spotify/YouTube embeds are not needed to show a page: their code loads once there is a track.
const GlobalMusicPlayer = dynamic(() => import("@/components/player/global-music-player").then((m) => m.GlobalMusicPlayer), { ssr: false });

type BrowserAudioContext = AudioContext & {
  resume: () => Promise<void>;
};

// What was playing when the page went away. Kept in the tab only: written on leaving, removed once read, so a copied tab stays silent.
const RESUME_KEY = "rg-player-resume";
type Resume = { tracks: Track[]; id: Track["id"]; seconds: number; playing: boolean; volume: number };

function takeSavedPlayback(): Resume | null {
  try {
    const saved = JSON.parse(sessionStorage.getItem(RESUME_KEY) ?? "null") as Resume | null;
    sessionStorage.removeItem(RESUME_KEY);
    return saved && saved.tracks.some((track) => track.id === saved.id) ? saved : null;
  } catch {
    return null;
  }
}

type PlayerContextValue = {
  tracks: Track[];
  currentTrack: Track | null;
  currentTrackId: Track["id"] | null;
  isPlaying: boolean;
  volume: number;
  progress: number;
  currentTime: number;
  duration: number;
  playTrackList: (tracks: Track[], startTrackId?: Track["id"]) => void;
  toggleTrack: (track: Track) => void;
  selectTrack: (track: Track) => void;
  togglePlayback: () => void;
  prevTrack: () => void;
  nextTrack: () => void;
  seek: (value: number) => void;
  changeVolume: (value: number) => void;
  toggleMute: () => void;
};

const PlayerContext = createContext<PlayerContextValue | null>(null);

export function PlayerProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isEmbedRoute = pathname.startsWith("/embed");
  const isSmartLinkRoute = pathname.startsWith("/smart-link");
  const [tracks, setTracks] = useState<Track[]>([]);
  const [currentTrackId, setCurrentTrackId] = useState<Track["id"] | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.8);
  const [previousVolume, setPreviousVolume] = useState(0.8);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [progress, setProgress] = useState(0);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const upcomingRef = useRef<HTMLAudioElement | null>(null); // never played: it puts the next title in the browser's cache
  const audioContextRef = useRef<BrowserAudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const mediaSourceRef = useRef<MediaElementAudioSourceNode | null>(null);
  const lastListenTrackIdRef = useRef<Track["id"] | null>(null);
  const embedHeardRef = useRef<EmbedHeard>(nothingHeard);
  const currentTrack = tracks.find((track) => track.id === currentTrackId) ?? null;
  const currentIndex = tracks.findIndex((track) => track.id === currentTrackId);

  // Seconds played of the current title, whichever player reports them (ours, Spotify, YouTube).
  const positionRef = useRef<{ id: Track["id"] | null; seconds: number }>({ id: null, seconds: 0 });
  const resumeRef = useRef<{ id: Track["id"]; seconds: number } | null>(null);
  const takeResume = () => {
    const resume = resumeRef.current;
    resumeRef.current = null;
    return resume && resume.id === currentTrackId ? resume.seconds : 0;
  };
  const savedRef = useRef<Resume | null>(null); // React dev runs effects twice, the saved playback can only be read once
  const latestRef = useRef({ tracks, currentTrackId, isPlaying, volume });
  useEffect(() => { latestRef.current = { tracks, currentTrackId, isPlaying, volume }; });

  // A reload, or signing in on the dashboard, picks the music up where it was.
  useEffect(() => {
    if (isEmbedRoute) return;
    const save = () => {
      const { tracks, currentTrackId: id, isPlaying: playing, volume } = latestRef.current;
      const seconds = positionRef.current.id === id ? positionRef.current.seconds : 0;
      if (id === null || (!playing && !seconds)) return; // nothing was listened to
      try { sessionStorage.setItem(RESUME_KEY, JSON.stringify({ tracks, id, seconds, playing, volume } satisfies Resume)); } catch { /* storage full or refused: starts fresh */ }
    };
    window.addEventListener("pagehide", save);
    return () => window.removeEventListener("pagehide", save);
  }, [isEmbedRoute]);

  // Signing in happens on the dashboard's address, and leaving the page stops the music: while it plays, sign-in gets its own window.
  useEffect(() => {
    if (!isPlaying) return;
    const onClick = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href^="/users/sign_"]') : null;
      if (!link || event.button || event.metaKey || event.ctrlKey || event.shiftKey) return;
      if (window.matchMedia("(display-mode: standalone)").matches) return; // the installed app opens windows with their own cookies
      const url = new URL(link.href);
      url.searchParams.set("next", `${window.location.origin}/users/signed-in`);
      if (window.open(url, "rg-sign-in", "popup,width=480,height=760")) event.preventDefault(); // blocked: same page, and the music resumes on return
    };
    window.addEventListener("click", onClick, true); // before the link's own navigation
    return () => window.removeEventListener("click", onClick, true);
  }, [isPlaying]);

  useEffect(() => {
    let cancelled = false;
    const saved = savedRef.current ??= isEmbedRoute ? null : takeSavedPlayback();
    if (saved) {
      resumeRef.current = { id: saved.id, seconds: saved.seconds };
      positionRef.current = { id: saved.id, seconds: saved.seconds };
      setTracks(saved.tracks);
      setCurrentTrackId(saved.id);
      setVolume(saved.volume);
      setIsPlaying(saved.playing);
      if (!saved.playing) return;
      // Browsers may refuse sound before the visitor touches the page: the first click or key starts it.
      const start = () => {
        window.removeEventListener("click", start);
        window.removeEventListener("keydown", start);
        if (positionRef.current.id !== saved.id || positionRef.current.seconds !== saved.seconds) return; // already playing
        setIsPlaying(false); // off then on: an embedded player that was refused still counts as playing
        setTimeout(() => setIsPlaying(true), 0);
      };
      window.addEventListener("click", start);
      window.addEventListener("keydown", start);
      return () => {
        window.removeEventListener("click", start);
        window.removeEventListener("keydown", start);
      };
    }

    void fetchPlayerBootstrap()
      .then((bootstrap) => {
        if (cancelled) {
          return;
        }

        const nextTracks = bootstrap.tracks;
        const nextCurrentTrack = bootstrap.current_track
          ? nextTracks.find((item) => item.id === bootstrap.current_track?.id) ?? bootstrap.current_track
          : nextTracks[0] ?? null;

        setTracks(nextTracks);
        setCurrentTrackId(nextCurrentTrack?.id ?? null);
        setIsPlaying(false);
        setCurrentTime(0);
        setDuration(0);
        setProgress(0);
      })
      .catch(() => {
        if (cancelled) {
          return;
        }

        setTracks([]);
        setCurrentTrackId(null);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const playTrackList = (nextTracks: Track[], startTrackId?: Track["id"]) => {
    if (!nextTracks.length) {
      return;
    }

    const nextCurrentTrack = typeof startTrackId !== "undefined"
      ? nextTracks.find((track) => track.id === startTrackId) ?? nextTracks[0]
      : nextTracks[0];

    setTracks(nextTracks);
    setCurrentTrackId(nextCurrentTrack.id);
    setCurrentTime(0);
    setDuration(0);
    setProgress(0);
    setIsPlaying(true);
  };

  const selectTrack = (track: Track) => {
    setTracks((prev) => prev.some((t) => t.id === track.id) ? prev : [...prev, track]);
    setCurrentTrackId(track.id);
    setCurrentTime(0);
    setDuration(0);
    setProgress(0);
    setIsPlaying(true);
  };

  const toggleTrack = (track: Track) => {
    if (currentTrackId === track.id) {
      setIsPlaying((value) => !value);
      return;
    }

    selectTrack(track);
  };

  const prevTrack = () => {
    if (!tracks.length) return;
    const prevIndex = currentIndex <= 0 ? tracks.length - 1 : currentIndex - 1;
    const nextTrack = tracks[prevIndex];
    setCurrentTrackId(nextTrack.id);
    setCurrentTime(0);
    setDuration(0);
    setProgress(0);
    setIsPlaying(true);
  };

  const nextTrack = () => {
    if (!tracks.length) return;
    const nextIndex = currentIndex >= tracks.length - 1 ? 0 : currentIndex + 1;
    const nextTrackItem = tracks[nextIndex];
    setCurrentTrackId(nextTrackItem.id);
    setCurrentTime(0);
    setDuration(0);
    setProgress(0);
    setIsPlaying(true);
  };

  const seek = (value: number) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(audio.duration) || audio.duration <= 0) return;
    const nextTime = (value / 100) * audio.duration;
    audio.currentTime = nextTime;
    setCurrentTime(nextTime);
    setProgress(value);
  };

  const changeVolume = (value: number) => {
    const safeValue = Math.min(1, Math.max(0, value));
    setVolume(safeValue);
    if (safeValue > 0) {
      setPreviousVolume(safeValue);
    }

    if (audioRef.current) {
      audioRef.current.volume = safeValue;
      audioRef.current.muted = safeValue <= 0;
    }
  };

  const toggleMute = () => {
    if (volume <= 0) {
      changeVolume(previousVolume > 0 ? previousVolume : 0.8);
      return;
    }

    setPreviousVolume(volume);
    changeVolume(0);
  };

  const togglePlayback = () => {
    setIsPlaying((value) => !value);
  };

  useEffect(() => {
    if (isEmbedRoute || isSmartLinkRoute) {
      document.documentElement.style.setProperty("--rg-player-offset-mobile", "0px");
      document.documentElement.style.setProperty("--rg-player-offset-desktop", "0px");
      document.documentElement.style.setProperty("--rg-player-sidebar-left", "0px");
      document.documentElement.style.setProperty("--rg-player-sidebar-right", "0px");
      return;
    }

    const audio = audioRef.current;
    if (!audio) return;

    audio.volume = volume;
    audio.muted = volume <= 0;
  }, [isEmbedRoute, isSmartLinkRoute, volume]);

  // Pages without the player remove Spotify's or YouTube's frame, and its sound with it.
  // The frames do not report it themselves: they are also removed when the next title plays elsewhere, and that would stop it.
  useEffect(() => {
    if ((isEmbedRoute || isSmartLinkRoute) && isExternalTrack(currentTrack)) setIsPlaying(false);
  }, [isEmbedRoute, isSmartLinkRoute, currentTrack]);

  // The embedded players (Spotify, YouTube) are the slow part of a first play: load their script while the page is idle.
  useEffect(() => {
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 1500));
    idle(() => warmSpotifyApi());
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;

    if (isExternalTrack(currentTrack) || !currentTrack.audio_url) {
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
      queueMicrotask(() => {
        setCurrentTime(0);
        setDuration(0);
        setProgress(0);
      });
      return;
    }
    audio.src = currentTrack.audio_url;
    audio.load(); // the next effect starts it: loading must not depend on isPlaying, or a pause would go back to 0:00
    audio.currentTime = takeResume();

    return () => {
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
    };
  }, [currentTrack, currentTrackId]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isExternalTrack(currentTrack)) {
      audio.pause();
      return;
    }

    if (isPlaying) {
      void audio.play().catch(() => setIsPlaying(false));
    } else {
      audio.pause();
    }
  }, [currentTrack, isPlaying]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleLoadedMetadata = () => {
      setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
    };

    const handleTimeUpdate = () => {
      const time = audio.currentTime || 0;
      const total = Number.isFinite(audio.duration) ? audio.duration : 0;
      if (time > 0) positionRef.current = { id: latestRef.current.currentTrackId, seconds: time };
      setCurrentTime(time);
      setProgress(total > 0 ? (time / total) * 100 : 0);
      // Near the end only: a title that would not be listened to must not use up the listener's data.
      if (total > 0 && total - time < 30) {
        const list = latestRef.current.tracks;
        const next = list[(currentIndex + 1) % list.length];
        if (next && next.id !== latestRef.current.currentTrackId && next.audio_url && !isExternalTrack(next)) {
          const upcoming = upcomingRef.current ??= new Audio();
          if (upcoming.dataset.url !== next.audio_url) {
            upcoming.dataset.url = next.audio_url;
            upcoming.preload = "auto";
            upcoming.src = next.audio_url;
          }
        }
      }
    };

    const handleEnded = () => nextTrack();

    audio.addEventListener("loadedmetadata", handleLoadedMetadata);
    audio.addEventListener("timeupdate", handleTimeUpdate);
    audio.addEventListener("ended", handleEnded);

    return () => {
      audio.removeEventListener("loadedmetadata", handleLoadedMetadata);
      audio.removeEventListener("timeupdate", handleTimeUpdate);
      audio.removeEventListener("ended", handleEnded);
    };
  }, [currentIndex]);

  useEffect(() => {
    return () => {
      mediaSourceRef.current?.disconnect();
      gainNodeRef.current?.disconnect();
      void audioContextRef.current?.close();
      mediaSourceRef.current = null;
      gainNodeRef.current = null;
      audioContextRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!currentTrack || !isPlaying || isExternalTrack(currentTrack)) {
      return;
    }

    if (lastListenTrackIdRef.current === currentTrack.id) {
      return;
    }

    const source = pathname.startsWith("/dashboard")
      ? "dashboard"
      : pathname.startsWith("/playlists")
        ? "playlist"
        : pathname.startsWith("/tracks")
          ? "discover"
          : "public";

    lastListenTrackIdRef.current = currentTrack.id;
    void sendTrackListen(currentTrack.slug, source);
  }, [currentTrack, isPlaying, pathname]);

  useEffect(() => {
    if (!isPlaying && currentTrackId === null) {
      lastListenTrackIdRef.current = null;
      embedHeardRef.current = nothingHeard; // the same title opened again starts counting from zero
    }
  }, [currentTrackId, isPlaying]);

  // A title played inside Spotify's or YouTube's own player never reaches our audio, so the effect above skips it:
  // it counts once 30 seconds were heard (lib/embed-listen.ts), with its own source so it can be told from a hosted listen.
  const countEmbedListen = (seconds: number) => {
    if (!currentTrack || !isExternalTrack(currentTrack)) return;
    embedHeardRef.current = heardAfter(embedHeardRef.current, currentTrack.id, seconds);
    if (embedHeardRef.current.seconds < EMBED_LISTEN_SECONDS || lastListenTrackIdRef.current === currentTrack.id) return;
    lastListenTrackIdRef.current = currentTrack.id;
    void sendTrackListen(currentTrack.slug, "embed");
  };

  const value = {
    tracks,
    currentTrack,
    currentTrackId,
    isPlaying,
    volume,
    progress,
    currentTime,
    duration,
    playTrackList,
    toggleTrack,
    selectTrack,
    togglePlayback,
    prevTrack,
    nextTrack,
    seek,
    changeVolume,
    toggleMute,
  };

  return (
    <PlayerContext.Provider value={value}>
      {children}
      {isEmbedRoute || isSmartLinkRoute || !currentTrack ? null : (
        <GlobalMusicPlayer
          track={currentTrack}
          tracks={tracks}
          currentTrackId={currentTrackId}
          isPlaying={isPlaying}
          onToggle={togglePlayback}
          onPrev={prevTrack}
          onNext={nextTrack}
          onSeek={seek}
          onVolumeChange={changeVolume}
          onToggleMute={toggleMute}
          onSelectTrack={toggleTrack}
          onOpenExternal={() => {
            openTrackRedirect(currentTrack);
          }}
          takeResume={takeResume}
          onPosition={(seconds) => { positionRef.current = { id: currentTrackId, seconds }; countEmbedListen(seconds); }}
          progress={progress}
          currentTime={currentTime}
          duration={duration}
          volume={volume}
        />
      )}
      <audio ref={audioRef} preload="metadata" className="hidden" />
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  const context = useContext(PlayerContext);

  if (!context) {
    throw new Error("usePlayer must be used within PlayerProvider");
  }

  return context;
}
