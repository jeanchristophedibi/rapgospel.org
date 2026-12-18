"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useAuth } from "@/components/auth/auth-provider";
import { usePlayer } from "@/components/player/player-provider";
import { NavbarSection } from "@/components/sections/navbar-section";
import { ConstructionPage } from "@/components/system/construction-page";
import { BackLink } from "@/components/ui/back-link";
import { ImageWithFallback } from "@/components/ui/image-with-fallback";
import { usePreferences } from "@/components/ui/preferences-provider";
import { ShareButton } from "@/components/ui/share-button";
import { getPublicArtistsApiBaseUrl, mapArtistDetail } from "@/lib/api/artists";
import { listenerFetch } from "@/lib/api-base-url";
import { getBackendAuthToken } from "@/lib/auth-token";
import { isMaintenanceMessage, toUserFacingErrorMessage } from "@/lib/debug-mode";
import { toggleTrackSave } from "@/lib/api/social-dashboard";
import { getPublicTracksApiBaseUrl, mapTrackDetailItem, mapTrackListItem, type TrackDetailItem, type TrackListItem } from "@/lib/api/tracks";
import {
  getTrackActionLabel,
  getTrackEmbedUrl,
  getTrackPlatformLabel,
  getTrackRedirectCtaLabel,
  getTrackSourceLabel,
  isExternalTrack,
} from "@/lib/track-playback";

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
      <path d="M8 6.5v11l9-5.5z" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
      <path d="M8 6h3v12H8zM13 6h3v12h-3z" />
    </svg>
  );
}

function HeartIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <path d="m12 20-1.45-1.32C5.4 14 2 10.92 2 7.15 2 4.07 4.42 2 7.5 2c1.74 0 3.41.81 4.5 2.09A6 6 0 0 1 16.5 2C19.58 2 22 4.07 22 7.15c0 3.77-3.4 6.85-8.55 11.54z" />
    </svg>
  );
}

function BookmarkIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1Z" />
    </svg>
  );
}

function RepeatIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <path d="M17 2v4h-4" />
      <path d="M7 22v-4h4" />
      <path d="M20 8a8 8 0 0 0-14.91-2" />
      <path d="M4 16a8 8 0 0 0 14.91 2" />
    </svg>
  );
}

function EditIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-3.5 w-3.5">
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4z" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-3.5 w-3.5">
      <path d="M3 6h18" />
      <path d="M8 6V4h8v2" />
      <path d="M19 6l-1 14H6L5 6" />
      <path d="M10 11v6M14 11v6" />
    </svg>
  );
}

function VolumeHighIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <path d="M11 5 6.5 9H3v6h3.5L11 19z" />
      <path d="M15.5 9.5a4 4 0 0 1 0 5" />
      <path d="M18.5 7a8 8 0 0 1 0 10" />
    </svg>
  );
}

function VolumeLowIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <path d="M11 5 6.5 9H3v6h3.5L11 19z" />
      <path d="M15.5 9.5a4 4 0 0 1 0 5" />
    </svg>
  );
}

function VolumeMuteIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <path d="M11 5 6.5 9H3v6h3.5L11 19z" />
      <path d="m16 9 5 5" />
      <path d="m21 9-5 5" />
    </svg>
  );
}

type TrackDetailPageProps = {
  slug?: string;
  track?: TrackDetailItem;
  relatedTracks?: TrackListItem[];
  errorMessage?: string;
};

type TrackComment = {
  id: string;
  authorId?: string;
  authorUsername?: string;
  author: string;
  body: string;
  createdAt: string;
};

export function TrackDetailPage({ slug, track: initialTrack, relatedTracks: initialRelatedTracks = [], errorMessage: initialErrorMessage }: TrackDetailPageProps) {
  const { locale, theme } = usePreferences();
  const { user } = useAuth();
  const isDark = theme === "dark";
  const userUsername = user?.name.toLowerCase().replace(/\s+/g, "") ?? "";
  const {
    currentTrackId,
    isPlaying: playerIsPlaying,
    progress: playerProgress,
    currentTime: playerCurrentTime,
    duration: playerDuration,
    volume,
    toggleTrack,
    seek,
    changeVolume,
    toggleMute,
  } = usePlayer();

  const [track, setTrack] = useState<TrackDetailItem | null>(initialTrack ?? null);
  const [relatedTracks, setRelatedTracks] = useState<TrackListItem[]>(initialRelatedTracks);
  const [errorMessage, setErrorMessage] = useState<string | null>(initialErrorMessage ?? null);
  const [isLoading, setIsLoading] = useState(!initialTrack);
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [saved, setSaved] = useState(false);
  const [saveCount, setSaveCount] = useState(0);
  const [comments, setComments] = useState<TrackComment[]>([]);
  const [commentBody, setCommentBody] = useState("");
  const [commentError, setCommentError] = useState("");
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editingCommentBody, setEditingCommentBody] = useState("");
  const [commentActionId, setCommentActionId] = useState<string | null>(null);
  const [likeError, setLikeError] = useState("");
  const [isSubmittingLike, setIsSubmittingLike] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [isSubmittingSave, setIsSubmittingSave] = useState(false);
  const [artistAvatarUrl, setArtistAvatarUrl] = useState<string | null>(null);

  const waveform = [32, 40, 61, 74, 43, 57, 70, 79, 41, 52, 66, 83, 47, 56, 63, 88, 38, 49, 58, 76, 45, 54, 80, 69, 35, 44, 59, 73, 42, 51, 67, 84];
  const durationSeconds = 148;
  const isCurrentTrack = currentTrackId === track?.id;
  const isPlaying = isCurrentTrack && playerIsPlaying;
  const progress = isCurrentTrack ? playerProgress : 0;

  const copy = locale === "fr"
    ? {
        back: "Retour aux titres",
        about: "A propos",
        artists: "Artistes",
        createdAt: "Cree le",
        genre: "Genre",
        tags: "Tags",
        comments: "Commentaires",
        by: "Par",
        play: "Lire l'extrait",
        pause: "Mettre en pause",
        share: "Partager",
        repost: "Repost",
        save: "Sauvegarder",
        saved: "Sauvegarde",
        likes: "likes",
        saves: "saves",
        like: "Like",
        related: "Titres lies",
        open: "Ouvrir",
        mute: "Couper le son",
        unmute: "Remettre le son",
        addComment: "Ajouter un commentaire",
        commentPlaceholder: "Ecrivez votre commentaire ici...",
        publishComment: "Publier le commentaire",
        saveComment: "Enregistrer",
        deleteComment: "Supprimer",
        editComment: "Modifier",
        cancelEdit: "Annuler",
        signInToInteract: "Connectez-vous pour liker ce titre et rejoindre la conversation.",
        noComments: "Aucun commentaire pour le moment. Lancez la discussion.",
        commentErrorGeneric: "Impossible de publier le commentaire.",
        commentAuthError: "Reconnectez-vous pour publier un commentaire.",
        commentUpdateError: "Impossible de modifier le commentaire.",
        commentDeleteError: "Impossible de supprimer le commentaire.",
        likeErrorGeneric: "Impossible de mettre a jour le like.",
        likeAuthError: "Reconnectez-vous pour liker ce titre.",
        saveErrorGeneric: "Impossible de mettre a jour la sauvegarde.",
        saveAuthError: "Reconnectez-vous pour sauvegarder ce titre.",
        preview: "Preview",
        playbackDisabled: "Ce morceau est externe. La lecture audio locale est desactivee.",
        embeddedPlayerAvailable: "Lecteur embarque disponible ci-dessous.",
        embeddedPlayerInGlobal: "Lecture via player.",
        playInPlayer: "Lire dans le player",
        playingInPlayer: "En lecture dans le player",
        openSource: "Ouvrir la source",
        externalLinks: "Liens plateforme",
        redirect: "Redirect",
        embedUnavailable: "Aucun player embarque disponible pour cette plateforme.",
      }
    : {
        back: "Back to tracks",
        about: "About",
        artists: "Artists",
        createdAt: "Created at",
        genre: "Genre",
        tags: "Tags",
        comments: "Comments",
        by: "By",
        play: "Play preview",
        pause: "Pause preview",
        share: "Share",
        repost: "Repost",
        save: "Save",
        saved: "Saved",
        likes: "likes",
        saves: "saves",
        like: "Like",
        related: "Related tracks",
        open: "Open",
        mute: "Mute",
        unmute: "Unmute",
        addComment: "Add a comment",
        commentPlaceholder: "Write your comment here...",
        publishComment: "Post comment",
        saveComment: "Save",
        deleteComment: "Delete",
        editComment: "Edit",
        cancelEdit: "Cancel",
        signInToInteract: "Sign in to like this track and join the conversation.",
        noComments: "No comments yet. Start the discussion.",
        commentErrorGeneric: "Unable to post comment.",
        commentAuthError: "You need to sign in again to post a comment.",
        commentUpdateError: "Unable to update comment.",
        commentDeleteError: "Unable to delete comment.",
        likeErrorGeneric: "Unable to update like.",
        likeAuthError: "You need to sign in again to like this track.",
        saveErrorGeneric: "Unable to update save.",
        saveAuthError: "You need to sign in again to save this track.",
        preview: "Preview",
        playbackDisabled: "This track is external. In-app audio playback is disabled.",
        embeddedPlayerAvailable: "Embedded player available below.",
        embeddedPlayerInGlobal: "Playback via player.",
        playInPlayer: "Play in player",
        playingInPlayer: "Playing in player",
        openSource: "Open source",
        externalLinks: "Platform links",
        redirect: "Redirect",
        embedUnavailable: "No embedded player is available for this platform.",
      };

  useEffect(() => {
    if (initialTrack || !slug) {
      return;
    }

    const apiBaseUrl = getPublicTracksApiBaseUrl();
    if (!apiBaseUrl) {
      setErrorMessage("Missing NEXT_PUBLIC_RAPGOSPEL_API_URL configuration.");
      setIsLoading(false);
      return;
    }

    const controller = new AbortController();
    setIsLoading(true);
    setErrorMessage(null);

    listenerFetch(`${apiBaseUrl}/tracks/${slug}`, {
      headers: {
        Accept: "application/json",
      },
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(response.status === 404 ? "Track not found." : `Unable to load track (${response.status}).`);
        }

        return response.json() as Promise<Record<string, unknown>>;
      })
      .then((payload) => {
        const rawTrack = payload.track ?? payload.data ?? payload;
        const rawRelated = Array.isArray(payload.related_tracks) ? payload.related_tracks : [];
        setTrack(mapTrackDetailItem(rawTrack));
        setRelatedTracks(rawRelated.map(mapTrackListItem));
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }

        setErrorMessage(toUserFacingErrorMessage(error instanceof Error ? error.message : "Unable to reach track endpoint.", locale));
      })
      .finally(() => {
        setIsLoading(false);
      });

    return () => controller.abort();
  }, [initialTrack, slug]);

  useEffect(() => {
    if (!track) {
      setLikeCount(0);
      setLiked(false);
      setComments([]);
      setArtistAvatarUrl(null);
      return;
    }

    setLikeCount(track.likes);
    setLiked(false);
    setSaveCount(track.saves_count);
    setSaved(false);
  }, [track, user]);

  useEffect(() => {
    if (!track?.user.username) {
      setArtistAvatarUrl(null);
      return;
    }

    const apiBaseUrl = getPublicArtistsApiBaseUrl();
    if (!apiBaseUrl) {
      return;
    }

    const controller = new AbortController();

    listenerFetch(`${apiBaseUrl}/artists/${track.user.username}`, {
      headers: {
        Accept: "application/json",
      },
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(`Unable to load artist (${response.status}).`);
        }

        return response.json() as Promise<Record<string, unknown>>;
      })
      .then((payload) => {
        const artist = mapArtistDetail(payload);
        setArtistAvatarUrl(artist.avatar_url.medium || artist.avatar_url.small || null);
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }

        setArtistAvatarUrl(null);
      });

    return () => controller.abort();
  }, [track?.user.username]);

  useEffect(() => {
    if (!track) {
      return;
    }

    const apiBaseUrl = getPublicTracksApiBaseUrl();
    if (!apiBaseUrl) {
      return;
    }

    const controller = new AbortController();

    listenerFetch(`${apiBaseUrl}/tracks/${track.slug}/comments`, {
      headers: {
        Accept: "application/json",
      },
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(`Unable to load comments (${response.status}).`);
        }

        return response.json() as Promise<Record<string, unknown>>;
      })
      .then((payload) => {
        const rawComments = Array.isArray(payload.data) ? payload.data : Array.isArray(payload.comments) ? payload.comments : [];
        const nextComments = rawComments.map((item) => {
          const raw = (typeof item === "object" && item !== null ? item : {}) as Record<string, unknown>;
          const rawUser = (typeof raw.user === "object" && raw.user !== null ? raw.user : {}) as Record<string, unknown>;
          return {
            id: String(raw.id ?? crypto.randomUUID()),
            authorId: typeof rawUser.id === "string" ? rawUser.id : typeof rawUser.id === "number" ? String(rawUser.id) : undefined,
            authorUsername: typeof rawUser.username === "string" ? rawUser.username : undefined,
            author:
              (typeof rawUser.name === "string" && rawUser.name) ||
              (typeof rawUser.full_name === "string" && rawUser.full_name) ||
              (typeof rawUser.username === "string" && rawUser.username) ||
              "RapGospel",
            body: typeof raw.body === "string" ? raw.body : "",
            createdAt: typeof raw.created_at === "string" ? raw.created_at : new Date().toISOString(),
          } satisfies TrackComment;
        });

        setComments(nextComments);
      })
      .catch(() => {
        setComments([]);
      });

    return () => controller.abort();
  }, [track]);

  if (isMaintenanceMessage(errorMessage, locale)) {
    return (
      <ConstructionPage
        title={locale === "fr" ? "Titre en construction" : "Track under construction"}
        description={locale === "fr"
          ? "Cette page titre ne reçoit pas encore un contenu exploitable depuis l'API. Elle bascule donc sur le même rendu site en construction."
          : "This track page does not receive usable content from the API yet. It therefore falls back to the same under construction layout."}
        primaryHref="/tracks"
        primaryLabel={locale === "fr" ? "Retour aux titres" : "Back to tracks"}
        secondaryLabel={locale === "fr" ? "Recharger la page" : "Reload page"}
        onSecondaryClick={() => {
          window.location.reload();
        }}
      />
    );
  }

  if (!track) {
    return (
      <main className={isDark ? "min-h-screen bg-black text-white" : "min-h-screen bg-stone-100 text-stone-950"}>
        <NavbarSection />
        <section className="px-4 py-8 sm:px-8">
          <div className="mx-auto max-w-4xl">
            {isLoading ? (
              <div className={isDark ? "rounded-2xl border border-dashed border-white/10 bg-zinc-950/60 px-6 py-5 text-sm text-zinc-400" : "rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-5 text-sm text-stone-600"}>
                {locale === "fr" ? "Chargement du titre..." : "Loading track..."}
              </div>
            ) : (
              <div className={isDark ? "rounded-2xl border border-red-500/20 bg-red-500/10 px-6 py-5 text-sm text-red-200" : "rounded-2xl border border-red-300 bg-red-50 px-6 py-5 text-sm text-red-700"}>
                {errorMessage || (locale === "fr" ? "Impossible de charger ce titre." : "Unable to load this track.")}
              </div>
            )}
          </div>
        </section>
      </main>
    );
  }

  const displayedArtistAvatar = artistAvatarUrl ?? track.user.avatar_url.medium;
  const external = isExternalTrack(track);
  const primaryExternalLink = track.external_links.find((item) => item.is_primary) ?? track.external_links[0] ?? null;
  const trackEmbedUrl = external ? getTrackEmbedUrl(track) : null;
  const isExternalTrackActive = external && isCurrentTrack;

  const currentSeconds = isCurrentTrack ? Math.round(playerCurrentTime) : 0;
  const formatTime = (secs: number) => {
    const minutes = Math.floor(secs / 60);
    const seconds = secs % 60;
    return `${minutes}:${String(seconds).padStart(2, "0")}`;
  };

  const handleTogglePlayback = () => {
    toggleTrack(track);
  };

  const handleSeek = (value: number) => {
    if (!isCurrentTrack) {
      toggleTrack(track);
      return;
    }

    seek(value);
  };

  const handleWaveformSeek = (index: number) => {
    const nextProgress = ((index + 1) / waveform.length) * 100;
    handleSeek(nextProgress);
  };

  const handleToggleLike = () => {
    if (!user) {
      return;
    }
    const apiBaseUrl = getPublicTracksApiBaseUrl();
    const token = getBackendAuthToken();

    if (!apiBaseUrl || !token) {
      setLikeError(copy.likeAuthError);
      return;
    }

    setIsSubmittingLike(true);
    setLikeError("");

    void listenerFetch(`${apiBaseUrl}/tracks/${track.slug}/like`, {
      method: liked ? "DELETE" : "POST",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
    })
      .then(async (response) => {
        const payload = (await response.json().catch(() => null)) as Record<string, unknown> | null;

        if (!response.ok) {
          throw new Error(
            (typeof payload?.error === "string" && payload.error)
            || (typeof payload?.message === "string" && payload.message)
            || copy.likeErrorGeneric,
          );
        }

        setLiked(Boolean(payload?.liked));
        setLikeCount(Number(payload?.likes_count ?? likeCount));
      })
      .catch((error: unknown) => {
        setLikeError(error instanceof Error ? error.message : copy.likeErrorGeneric);
      })
      .finally(() => {
        setIsSubmittingLike(false);
      });
  };

  const handleCommentSubmit = () => {
    if (!user || !commentBody.trim() || !track) {
      return;
    }

    const apiBaseUrl = getPublicTracksApiBaseUrl();
    const token = getBackendAuthToken();

    if (!apiBaseUrl || !token) {
      setCommentError(copy.commentAuthError);
      return;
    }

    setIsSubmittingComment(true);
    setCommentError("");

    void listenerFetch(`${apiBaseUrl}/tracks/${track.slug}/comments`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        body: commentBody.trim(),
      }),
    })
      .then(async (response) => {
        const payload = (await response.json().catch(() => null)) as Record<string, unknown> | null;

        if (!response.ok) {
          throw new Error(
            (typeof payload?.error === "string" && payload.error)
            || (typeof payload?.message === "string" && payload.message)
            || copy.commentErrorGeneric,
          );
        }

        const raw = ((payload?.comment ?? payload?.data ?? payload) || {}) as Record<string, unknown>;
        const rawUser = (typeof raw.user === "object" && raw.user !== null ? raw.user : {}) as Record<string, unknown>;
        const nextComment: TrackComment = {
          id: String(raw.id ?? Date.now()),
          authorId: typeof rawUser.id === "string" ? rawUser.id : typeof rawUser.id === "number" ? String(rawUser.id) : user.id,
          authorUsername: typeof rawUser.username === "string" ? rawUser.username : userUsername,
          author:
            (typeof rawUser.name === "string" && rawUser.name) ||
            (typeof rawUser.full_name === "string" && rawUser.full_name) ||
            (typeof rawUser.username === "string" && rawUser.username) ||
            user.name,
          body: typeof raw.body === "string" ? raw.body : commentBody.trim(),
          createdAt: typeof raw.created_at === "string" ? raw.created_at : new Date().toISOString(),
        };

        setComments((current) => [nextComment, ...current]);
        setCommentBody("");
      })
      .catch((error: unknown) => {
        setCommentError(error instanceof Error ? error.message : copy.commentErrorGeneric);
      })
      .finally(() => {
        setIsSubmittingComment(false);
      });
  };

  const handleToggleSave = async () => {
    if (!user) {
      return;
    }

    try {
      setIsSubmittingSave(true);
      setSaveError("");
      const payload = await toggleTrackSave(track.slug, !saved);
      setSaved(payload.saved);
      setSaveCount(payload.saves_count);
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : copy.saveErrorGeneric);
    } finally {
      setIsSubmittingSave(false);
    }
  };

  const isCommentOwner = (comment: TrackComment) => {
    if (!user) {
      return false;
    }

    return comment.authorId === user.id
      || comment.authorUsername === userUsername
      || comment.author === user.name;
  };

  const handleStartEditComment = (comment: TrackComment) => {
    setCommentError("");
    setEditingCommentId(comment.id);
    setEditingCommentBody(comment.body);
  };

  const handleCancelEditComment = () => {
    setEditingCommentId(null);
    setEditingCommentBody("");
  };

  const handleSaveComment = (comment: TrackComment) => {
    if (!track) {
      return;
    }

    const apiBaseUrl = getPublicTracksApiBaseUrl();
    const token = getBackendAuthToken();

    if (!apiBaseUrl || !token) {
      setCommentError(copy.commentAuthError);
      return;
    }

    setCommentActionId(comment.id);
    setCommentError("");

    void listenerFetch(`${apiBaseUrl}/tracks/${track.slug}/comments/${comment.id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        body: editingCommentBody.trim(),
      }),
    })
      .then(async (response) => {
        const payload = (await response.json().catch(() => null)) as Record<string, unknown> | null;

        if (!response.ok) {
          throw new Error(
            (typeof payload?.error === "string" && payload.error)
            || (typeof payload?.message === "string" && payload.message)
            || copy.commentUpdateError,
          );
        }

        const raw = ((payload?.comment ?? payload?.data ?? payload) || {}) as Record<string, unknown>;
        const nextBody = typeof raw.body === "string" ? raw.body : editingCommentBody.trim();
        const nextCreatedAt = typeof raw.created_at === "string" ? raw.created_at : comment.createdAt;

        setComments((current) =>
          current.map((item) =>
            item.id === comment.id
              ? {
                  ...item,
                  body: nextBody,
                  createdAt: nextCreatedAt,
                }
              : item,
          ),
        );
        setEditingCommentId(null);
        setEditingCommentBody("");
      })
      .catch((error: unknown) => {
        setCommentError(error instanceof Error ? error.message : copy.commentUpdateError);
      })
      .finally(() => {
        setCommentActionId(null);
      });
  };

  const handleDeleteComment = (comment: TrackComment) => {
    if (!track) {
      return;
    }

    const apiBaseUrl = getPublicTracksApiBaseUrl();
    const token = getBackendAuthToken();

    if (!apiBaseUrl || !token) {
      setCommentError(copy.commentAuthError);
      return;
    }

    setCommentActionId(comment.id);
    setCommentError("");

    void listenerFetch(`${apiBaseUrl}/tracks/${track.slug}/comments/${comment.id}`, {
      method: "DELETE",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
    })
      .then(async (response) => {
        const payload = (await response.json().catch(() => null)) as Record<string, unknown> | null;

        if (!response.ok) {
          throw new Error(
            (typeof payload?.error === "string" && payload.error)
            || (typeof payload?.message === "string" && payload.message)
            || copy.commentDeleteError,
          );
        }

        setComments((current) => current.filter((item) => item.id !== comment.id));
        if (editingCommentId === comment.id) {
          setEditingCommentId(null);
          setEditingCommentBody("");
        }
      })
      .catch((error: unknown) => {
        setCommentError(error instanceof Error ? error.message : copy.commentDeleteError);
      })
      .finally(() => {
        setCommentActionId(null);
      });
  };

  const formatCommentDateTime = (value: string) =>
    new Date(value).toLocaleString(locale === "fr" ? "fr-FR" : "en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  const VolumeIcon = volume <= 0 ? VolumeMuteIcon : volume < 0.5 ? VolumeLowIcon : VolumeHighIcon;

  return (
    <main className={isDark ? "min-h-screen bg-black text-white" : "min-h-screen bg-stone-100 text-stone-950"}>
      <NavbarSection />

      <section className="px-4 py-8 sm:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="animate-[rg-card-rise_700ms_ease-out_both]">
            <BackLink href="/tracks" label={copy.back} isDark={isDark} />
          </div>

          <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-start">
            <div className="min-w-0">
                <div className="mb-4 flex items-center gap-4 animate-[rg-card-rise_760ms_ease-out_both]">
                  <ImageWithFallback
                    src={displayedArtistAvatar}
                  alt={track.user.username}
                  width={40}
                  height={40}
                  className="h-10 w-10 rounded-full object-cover shadow-md"
                />
                <div>
                  <p className={isDark ? "text-sm text-zinc-400" : "text-sm text-stone-600"}>{track.user.username}</p>
                  <h1 className="text-2xl font-bold animate-[rg-hero-copy-rise_720ms_ease-out_both]">{track.title}</h1>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <span className={isDark ? "rounded-full border border-white/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-200" : "rounded-full border border-stone-300 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-stone-700"}>
                      {getTrackSourceLabel(track, locale)}
                    </span>
                    <span className={isDark ? "rounded-full border border-white/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-400" : "rounded-full border border-stone-300 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-stone-500"}>
                      {external ? copy.redirect : track.playback_mode}
                    </span>
                  </div>
                </div>
              </div>

              <div className={isDark ? "animate-[rg-card-rise_840ms_ease-out_both] rounded-2xl bg-zinc-950 p-6" : "animate-[rg-card-rise_840ms_ease-out_both] rounded-2xl border border-stone-300 bg-white p-6"}>
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex min-w-0 items-center gap-3">
                    <button
                      type="button"
                      onClick={handleTogglePlayback}
                      className={`inline-flex h-12 min-w-12 shrink-0 items-center justify-center rounded-full bg-brand-600 px-4 text-white transition duration-300 hover:scale-[1.03] hover:bg-brand-700 ${
                        isPlaying ? "shadow-[0_0_24px_rgba(236,72,153,0.45)]" : ""
                      }`}
                    >
                      {external ? <PlayIcon /> : isPlaying ? <PauseIcon /> : <PlayIcon />}
                    </button>
                      <div className="min-w-0">
                        <p className={isDark ? "truncate text-xs uppercase tracking-[0.22em] text-zinc-500" : "truncate text-xs uppercase tracking-[0.22em] text-stone-500"}>
                          {copy.preview}
                        </p>
                        <p className={isDark ? "truncate text-sm text-zinc-400" : "truncate text-sm text-stone-600"}>
                          {external
                            ? (trackEmbedUrl
                              ? copy.embeddedPlayerInGlobal
                              : (primaryExternalLink ? getTrackPlatformLabel(primaryExternalLink.platform) : copy.playbackDisabled))
                            : track.audio_url}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleTogglePlayback}
                      className="inline-flex shrink-0 items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
                    >
                      {external
                        ? (trackEmbedUrl ? copy.playInPlayer : getTrackRedirectCtaLabel(track, locale))
                        : isPlaying ? copy.pause : copy.play}
                    </button>
                  </div>
                  {external ? (
                    <div className={isDark ? "rounded-[1.4rem] border border-white/10 bg-black/70 px-4 py-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-white/15" : "rounded-[1.4rem] border border-stone-300 bg-stone-50 px-4 py-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-stone-400"}>
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <p className={isDark ? "text-sm text-zinc-300" : "text-sm text-stone-700"}>
                            {trackEmbedUrl ? copy.embeddedPlayerInGlobal : copy.playbackDisabled}
                          </p>
                          {trackEmbedUrl && isExternalTrackActive ? (
                            <p className="mt-2 inline-flex rounded-full bg-brand-600 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-white">
                              {copy.playingInPlayer}
                            </p>
                          ) : null}
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={handleTogglePlayback}
                            className={isDark ? "inline-flex min-h-11 items-center justify-center rounded-full bg-white px-4 py-2 text-sm font-semibold text-black hover:bg-zinc-200" : "inline-flex min-h-11 items-center justify-center rounded-full bg-stone-950 px-4 py-2 text-sm font-semibold text-white hover:bg-stone-800"}
                          >
                            {trackEmbedUrl ? copy.playInPlayer : getTrackRedirectCtaLabel(track, locale)}
                          </button>
                          {primaryExternalLink ? (
                            <a
                              href={primaryExternalLink.url}
                              target="_blank"
                              rel="noreferrer"
                              className={isDark ? "inline-flex min-h-11 items-center justify-center rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-white hover:bg-white/10" : "inline-flex min-h-11 items-center justify-center rounded-full border border-stone-300 bg-white px-4 py-2 text-sm font-semibold text-stone-900 hover:bg-stone-100"}
                            >
                              {copy.openSource}
                            </a>
                          ) : null}
                        </div>
                      </div>
                      {trackEmbedUrl ? null : (
                        <p className={isDark ? "mt-3 text-xs text-zinc-500" : "mt-3 text-xs text-stone-500"}>
                          {copy.embedUnavailable}
                        </p>
                      )}
                      {track.external_links.length > 0 ? (
                        <div className="mt-4 flex flex-wrap gap-2">
                          {track.external_links.map((link) => (
                            <a
                              key={`${link.platform}-${link.url}`}
                              href={link.url}
                              target="_blank"
                              rel="noreferrer"
                              className={isDark ? "inline-flex rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-zinc-200 transition hover:bg-white/10" : "inline-flex rounded-full border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 transition hover:bg-stone-100"}
                            >
                              {getTrackPlatformLabel(link.platform)}
                              {link.is_primary ? " · Primary" : ""}
                            </a>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  ) : (
                    <>
                      <div className={isDark ? "rounded-[1.4rem] border border-white/10 bg-black/70 px-4 py-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-white/15" : "rounded-[1.4rem] border border-stone-300 bg-stone-50 px-4 py-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-stone-400"}>
                        <div className="flex items-end gap-1.5">
                          {waveform.map((height, index) => {
                              const played = (index / waveform.length) * 100 <= progress;

                            return (
                              <button
                                key={index}
                                type="button"
                                onClick={() => handleWaveformSeek(index)}
                                aria-label={`Seek to ${Math.round(((index + 1) / waveform.length) * durationSeconds)} seconds`}
                                className={`w-full rounded-full transition-all duration-300 ${
                                  played
                                    ? "bg-gradient-to-t from-brand-700 via-brand-500 to-pink-300 shadow-[0_0_18px_rgba(236,72,153,0.35)]"
                                    : isDark
                                      ? "bg-zinc-400/85"
                                      : "bg-stone-500"
                                }`}
                                style={{
                                  height: `${Math.max(14, Math.round(height * 0.78)) + (isPlaying && played ? (index % 3) + 2 : 0)}px`,
                                  opacity: played ? 1 : 0.95,
                                  transform: isPlaying && played ? `translateY(-${index % 2}px)` : "translateY(0px)",
                                }}
                              />
                            );
                          })}
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div className="relative">
                          <div className={isDark ? "pointer-events-none absolute inset-y-0 left-0 right-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-white/10" : "pointer-events-none absolute inset-y-0 left-0 right-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-stone-300"} />
                          <div
                            className="pointer-events-none absolute left-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-brand-600 transition-all duration-300"
                            style={{ width: `${progress}%` }}
                          />
                          <input
                            type="range"
                            min={0}
                            max={100}
                            step={0.1}
                            value={progress}
                            onChange={(event) => handleSeek(Number(event.target.value))}
                            aria-label="Track progress"
                            className="rg-range relative z-10 w-full cursor-pointer bg-transparent outline-none"
                            style={{ ["--rg-range-fill" as string]: `${progress}%` }}
                          />
                        </div>

                        <div className="flex items-center justify-between text-xs">
                          <span className={isDark ? "text-zinc-500" : "text-stone-500"}>{formatTime(currentSeconds)}</span>
                          <span className={isDark ? "text-zinc-500" : "text-stone-500"}>{formatTime(isCurrentTrack && playerDuration > 0 ? Math.round(playerDuration) : durationSeconds)}</span>
                        </div>

                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={toggleMute}
                            aria-label={volume <= 0 ? copy.unmute : copy.mute}
                            className={isDark ? "inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/5 text-zinc-400 transition hover:bg-white/10 hover:text-white" : "inline-flex h-8 w-8 items-center justify-center rounded-full border border-stone-300 bg-white text-stone-600 transition hover:bg-stone-100 hover:text-stone-950"}
                          >
                            <VolumeIcon />
                          </button>
                          <div className="relative w-full">
                            <div className={isDark ? "pointer-events-none absolute inset-y-0 left-0 right-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-white/10" : "pointer-events-none absolute inset-y-0 left-0 right-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-stone-300"} />
                            <div
                              className="pointer-events-none absolute left-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-brand-600 transition-all duration-300"
                              style={{ width: `${volume * 100}%` }}
                            />
                            <input
                              type="range"
                              min={0}
                              max={1}
                              step={0.01}
                              value={volume}
                              onChange={(event) => changeVolume(Number(event.target.value))}
                              aria-label="Volume"
                              className="rg-range relative z-10 w-full cursor-pointer bg-transparent outline-none"
                              style={{ ["--rg-range-fill" as string]: `${Math.max(0, Math.min(volume * 100, 100))}%` }}
                            />
                          </div>
                          <span className={isDark ? "w-10 text-right text-xs text-zinc-500" : "w-10 text-right text-xs text-stone-500"}>
                            {Math.round(volume * 100)}%
                          </span>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>

              <div className={isDark ? "mt-8 animate-[rg-card-rise_920ms_ease-out_both] rounded-2xl border border-white/10 bg-zinc-950/70 p-6" : "mt-8 animate-[rg-card-rise_920ms_ease-out_both] rounded-2xl border border-stone-300 bg-white p-6"}>
                <dt className={isDark ? "text-sm font-medium text-zinc-500" : "text-sm font-medium text-stone-500"}>{copy.about}</dt>
                <dd className="mt-2 max-w-prose text-base leading-7">{track.description}</dd>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className={isDark ? "animate-[rg-card-rise_1000ms_ease-out_both] rounded-2xl border border-white/10 bg-zinc-950/70 p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-white/15" : "animate-[rg-card-rise_1000ms_ease-out_both] rounded-2xl border border-stone-300 bg-white p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-stone-400"}>
                  <dt className={isDark ? "text-sm font-medium text-zinc-500" : "text-sm font-medium text-stone-500"}>{copy.artists}</dt>
                  <dd className="mt-3">
                    <Link href={`/artists/${track.user.username}`} className="inline-flex items-center gap-4">
                      <ImageWithFallback
                        src={displayedArtistAvatar}
                        alt={track.user.username}
                        width={48}
                        height={48}
                        className="h-12 w-12 rounded-full object-cover shadow"
                      />
                      <div>
                        <div className="text-base font-medium">{track.user.full_name || track.user.username}</div>
                        <div className={isDark ? "text-sm text-zinc-500" : "text-sm text-stone-500"}>@{track.user.username}</div>
                      </div>
                    </Link>
                  </dd>
                </div>

                <div className={isDark ? "animate-[rg-card-rise_1080ms_ease-out_both] rounded-2xl border border-white/10 bg-zinc-950/70 p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-white/15" : "animate-[rg-card-rise_1080ms_ease-out_both] rounded-2xl border border-stone-300 bg-white p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-stone-400"}>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6">
                    <div>
                      <dt className={isDark ? "text-sm font-medium text-zinc-500" : "text-sm font-medium text-stone-500"}>{copy.createdAt}</dt>
                      <dd className="mt-1 text-sm">
                        {new Date(track.createdAt).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </dd>
                    </div>

                    <div>
                      <dt className={isDark ? "text-sm font-medium text-zinc-500" : "text-sm font-medium text-stone-500"}>{copy.genre}</dt>
                      <dd className="mt-1 text-sm">{track.genre}</dd>
                    </div>
                  </div>

                  <div className="mt-6">
                    <dt className={isDark ? "text-sm font-medium text-zinc-500" : "text-sm font-medium text-stone-500"}>{copy.tags}</dt>
                    <dd className="mt-2 flex flex-wrap gap-2">
                      {track.tags.map((tag) => (
                        <Link
                          key={tag}
                          href="/tracks"
                          className="inline-flex items-center rounded-full bg-brand-600/10 px-3 py-1 text-sm font-medium text-brand-200 transition hover:bg-brand-600/20"
                        >
                          {tag}
                        </Link>
                      ))}
                    </dd>
                  </div>

                  {track.external_links.length > 0 ? (
                    <div className="mt-6">
                      <dt className={isDark ? "text-sm font-medium text-zinc-500" : "text-sm font-medium text-stone-500"}>{copy.externalLinks}</dt>
                      <dd className="mt-2 flex flex-wrap gap-2">
                        {track.external_links.map((link) => (
                          <a
                            key={`${link.platform}-${link.url}`}
                            href={link.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center rounded-full bg-brand-600/10 px-3 py-1 text-sm font-medium text-brand-200 transition hover:bg-brand-600/20"
                          >
                            {getTrackPlatformLabel(link.platform)}
                          </a>
                        ))}
                      </dd>
                    </div>
                  ) : null}
                </div>
              </div>

              <div className={isDark ? "mt-8 border-t border-white/10 pt-8" : "mt-8 border-t border-stone-300 pt-8"}>
                <h2 className="text-xl font-bold">{copy.comments}</h2>
                {user ? (
                  <div className="mt-6 space-y-4">
                    <div className={isDark ? "rounded-2xl border border-white/10 bg-zinc-950/60 p-5" : "rounded-2xl border border-stone-300 bg-white p-5"}>
                      <p className="text-sm font-semibold">{copy.addComment}</p>
                      <textarea
                        value={commentBody}
                        onChange={(event) => setCommentBody(event.target.value)}
                        placeholder={copy.commentPlaceholder}
                        className={isDark ? "mt-4 min-h-28 w-full rounded-2xl border border-white/10 bg-black/35 px-4 py-3 text-sm text-white outline-none transition placeholder:text-zinc-500 focus:border-white/25" : "mt-4 min-h-28 w-full rounded-2xl border border-stone-300 bg-stone-50 px-4 py-3 text-sm text-stone-950 outline-none transition placeholder:text-stone-400 focus:border-stone-500"}
                      />
                      {commentError ? (
                        <div className={isDark ? "mt-4 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-200" : "mt-4 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700"}>
                          {commentError}
                        </div>
                      ) : null}
                      <div className="mt-4 flex justify-stretch sm:justify-end">
                        <button
                          type="button"
                          onClick={handleCommentSubmit}
                          className="w-full rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-50 sm:w-auto"
                          disabled={!commentBody.trim() || isSubmittingComment}
                        >
                          {isSubmittingComment ? (locale === "fr" ? "Envoi..." : "Posting...") : copy.publishComment}
                        </button>
                      </div>
                    </div>

                    <div className="space-y-3">
                      {comments.length > 0 ? comments.map((comment) => (
                        <div key={comment.id} className={isDark ? "rounded-2xl border border-white/10 bg-zinc-950/60 p-5" : "rounded-2xl border border-stone-300 bg-white p-5"}>
                          <div className="flex items-center justify-between gap-4">
                            <p className="text-sm font-semibold">{comment.author}</p>
                            <p className={isDark ? "text-xs text-zinc-500" : "text-xs text-stone-500"}>
                              {formatCommentDateTime(comment.createdAt)}
                            </p>
                          </div>
                          {editingCommentId === comment.id ? (
                            <div className="mt-3 space-y-3">
                              <textarea
                                value={editingCommentBody}
                                onChange={(event) => setEditingCommentBody(event.target.value)}
                                className={isDark ? "min-h-24 w-full rounded-2xl border border-white/10 bg-black/35 px-4 py-3 text-sm text-white outline-none transition placeholder:text-zinc-500 focus:border-white/25" : "min-h-24 w-full rounded-2xl border border-stone-300 bg-stone-50 px-4 py-3 text-sm text-stone-950 outline-none transition placeholder:text-stone-400 focus:border-stone-500"}
                              />
                              <div className="flex flex-wrap justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={handleCancelEditComment}
                                  className={isDark ? "rounded-xl border border-white/15 px-3 py-2 text-xs font-semibold text-zinc-300 transition hover:border-white/30 hover:text-white" : "rounded-xl border border-stone-300 px-3 py-2 text-xs font-semibold text-stone-600 transition hover:border-stone-500 hover:text-stone-950"}
                                >
                                  {copy.cancelEdit}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleSaveComment(comment)}
                                  disabled={!editingCommentBody.trim() || commentActionId === comment.id}
                                  className="rounded-xl bg-brand-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-brand-700 disabled:opacity-50"
                                >
                                  {commentActionId === comment.id ? (locale === "fr" ? "Enregistrement..." : "Saving...") : copy.saveComment}
                                </button>
                              </div>
                            </div>
                          ) : (
                            <p className={isDark ? "mt-3 text-sm leading-7 text-zinc-300" : "mt-3 text-sm leading-7 text-stone-700"}>{comment.body}</p>
                          )}
                          {isCommentOwner(comment) && editingCommentId !== comment.id ? (
                            <div className="mt-4 flex flex-wrap justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => handleStartEditComment(comment)}
                                className={isDark ? "inline-flex items-center gap-1.5 rounded-xl border border-white/15 px-3 py-2 text-xs font-semibold text-zinc-300 transition hover:border-white/30 hover:text-white" : "inline-flex items-center gap-1.5 rounded-xl border border-stone-300 px-3 py-2 text-xs font-semibold text-stone-600 transition hover:border-stone-500 hover:text-stone-950"}
                              >
                                <EditIcon />
                                {copy.editComment}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteComment(comment)}
                                disabled={commentActionId === comment.id}
                                className={isDark ? "inline-flex items-center gap-1.5 rounded-xl border border-red-500/30 px-3 py-2 text-xs font-semibold text-red-300 transition hover:bg-red-500/10 disabled:opacity-50" : "inline-flex items-center gap-1.5 rounded-xl border border-red-300 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"}
                              >
                                <TrashIcon />
                                {commentActionId === comment.id ? (locale === "fr" ? "Suppression..." : "Deleting...") : copy.deleteComment}
                              </button>
                            </div>
                          ) : null}
                        </div>
                      )) : (
                        <div className={isDark ? "rounded-2xl border border-dashed border-white/10 bg-zinc-950/60 p-6 text-sm text-zinc-400" : "rounded-2xl border border-dashed border-stone-300 bg-white p-6 text-sm text-stone-600"}>
                          {copy.noComments}
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className={isDark ? "mt-6 rounded-2xl border border-dashed border-white/10 bg-zinc-950/60 p-6 text-sm text-zinc-400" : "mt-6 rounded-2xl border border-dashed border-stone-300 bg-white p-6 text-sm text-stone-600"}>
                    {copy.signInToInteract}{" "}
                    <Link href="/users/sign_in" className="font-semibold text-brand-600 hover:text-brand-700">
                      Log in
                    </Link>
                  </div>
                )}
              </div>

              <div className="mt-8">
                <h2 className="text-2xl font-black tracking-tight">{copy.related}</h2>
                <div className="mt-5 space-y-3">
                  {relatedTracks.map((item) => (
                    <Link
                      key={item.slug}
                      href={`/tracks/${item.slug}`}
                      className={isDark ? "flex items-center gap-4 rounded-2xl border border-white/10 bg-black/50 p-3 transition hover:border-white/20 hover:bg-zinc-900" : "flex items-center gap-4 rounded-2xl border border-stone-300 bg-stone-50 p-3 transition hover:border-stone-400 hover:bg-white"}
                    >
                      <ImageWithFallback
                        src={item.cover_url.small}
                        alt={item.title}
                        width={56}
                        height={56}
                        className="h-14 w-14 rounded-xl object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">{item.title}</p>
                        <div className="mt-1 flex flex-wrap items-center gap-2">
                          <p className={isDark ? "truncate text-xs text-zinc-400" : "truncate text-xs text-stone-600"}>
                            {copy.by} {item.user.username}
                          </p>
                          <span className={isDark ? "rounded-full border border-white/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-300" : "rounded-full border border-stone-200 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-600"}>
                            {getTrackSourceLabel(item, locale)}
                          </span>
                        </div>
                      </div>
                      <span className="rounded-full bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white">
                        {getTrackActionLabel(item, locale)}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            <aside className="space-y-5 lg:sticky lg:top-24">
              <div className="space-y-5">
                <div className="relative group">
                  <ImageWithFallback
                    src={track.cover_url.cropped_image || track.cover_url.large}
                    alt={track.title}
                    width={420}
                    height={420}
                    className="w-full rounded-2xl object-cover shadow-lg"
                  />
                  <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-black/40 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                    <PlayIcon />
                  </div>
                </div>

                <div className={isDark ? "rounded-2xl border border-white/10 bg-zinc-950/70 p-4" : "rounded-2xl border border-stone-300 bg-white p-4"}>
                  {likeError || saveError ? (
                    <div className={isDark ? "mb-3 rounded-xl border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs text-red-200" : "mb-3 rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-700"}>
                      {likeError || saveError}
                    </div>
                  ) : null}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <ShareButton
                      isDark={isDark}
                      label={copy.share}
                      copiedLabel={locale === "fr" ? "Copie !" : "Copied!"}
                      className={isDark ? "inline-flex items-center gap-2 rounded-full px-2 py-2 text-zinc-300 transition-all duration-300 hover:text-white active:scale-95" : "inline-flex items-center gap-2 rounded-full px-2 py-2 text-stone-600 transition-all duration-300 hover:text-stone-950 active:scale-95"}
                    />

                    <button
                      type="button"
                      onClick={handleToggleLike}
                      disabled={!user || isSubmittingLike}
                      className={isDark ? "inline-flex items-center gap-2 rounded-full px-2 py-2 text-zinc-300 transition hover:text-white" : "inline-flex items-center gap-2 rounded-full px-2 py-2 text-stone-600 transition hover:text-stone-950"}
                    >
                      <span className={liked ? "text-brand-600" : ""}>
                        <HeartIcon />
                      </span>
                      <span className="text-sm">
                        {likeCount} {copy.likes}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleToggleSave()}
                      disabled={!user || isSubmittingSave}
                      className={isDark ? "inline-flex items-center gap-2 rounded-full px-2 py-2 text-zinc-300 transition hover:text-white" : "inline-flex items-center gap-2 rounded-full px-2 py-2 text-stone-600 transition hover:text-stone-950"}
                    >
                      <span className={saved ? "text-brand-600" : ""}>
                        <BookmarkIcon />
                      </span>
                      <span className="text-sm">
                        {saveCount} {copy.saves}
                      </span>
                    </button>

                    <button
                      type="button"
                      className={isDark ? "inline-flex items-center gap-2 rounded-full px-2 py-2 text-zinc-300 transition hover:text-white" : "inline-flex items-center gap-2 rounded-full px-2 py-2 text-stone-600 transition hover:text-stone-950"}
                    >
                      <RepeatIcon />
                      <span className="text-sm">{copy.repost}</span>
                    </button>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </main>
  );
}
