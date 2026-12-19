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
import { isExternalTrack, openTrackRedirect } from "@/lib/track-playback";

// The player bar and the Spotify/YouTube embeds are not needed to show a page: their code loads once there is a track.
const GlobalMusicPlayer = dynamic(() => import("@/components/player/global-music-player").then((m) => m.GlobalMusicPlayer), { ssr: false });

type BrowserAudioContext = AudioContext & {
  resume: () => Promise<void>;
};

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
  const audioContextRef = useRef<BrowserAudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const mediaSourceRef = useRef<MediaElementAudioSourceNode | null>(null);
  const lastListenTrackIdRef = useRef<Track["id"] | null>(null);
  const currentTrack = tracks.find((track) => track.id === currentTrackId) ?? null;
  const currentIndex = tracks.findIndex((track) => track.id === currentTrackId);

  useEffect(() => {
    let cancelled = false;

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
    audio.load();

    if (isPlaying) {
      void audio.play().catch(() => setIsPlaying(false));
    }

    return () => {
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
    };
  }, [currentTrack, currentTrackId, isPlaying]);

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
      setCurrentTime(time);
      setProgress(total > 0 ? (time / total) * 100 : 0);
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
    }
  }, [currentTrackId, isPlaying]);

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
          progress={progress}
          currentTime={currentTime}
          duration={duration}
          volume={volume}
        />
      )}
      <audio ref={audioRef} preload="metadata" crossOrigin="anonymous" className="hidden" />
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
