"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/components/auth/auth-provider";
import { usePlayer } from "@/components/player/player-provider";
import { NavbarSection } from "@/components/sections/navbar-section";
import { ConstructionPage } from "@/components/system/construction-page";
import { BackLink } from "@/components/ui/back-link";
import { ImageWithFallback } from "@/components/ui/image-with-fallback";
import { usePreferences } from "@/components/ui/preferences-provider";
import { ShareButton } from "@/components/ui/share-button";
import { SyncedLyrics, type LyricsLine } from "@/components/tracks/synced-lyrics";
import { TrackCredits } from "@/components/tracks/track-credits";
import { getPublicArtistsApiBaseUrl, mapArtistDetail, type ArtistDetailItem } from "@/lib/api/artists";
import { heights } from "@/components/landing/wave";
import { BigPlayButton, CoverRail, MonoLabel, PlatformButtons, SectionTitle, StatusBox, TrackRows, formatDuration, releaseKindLabel, useLecteurTheme } from "@/components/lecteur/lecteur";
import { FooterSection } from "@/components/sections/footer-section";
import { authedFetch } from "@/lib/authed-fetch";
import { listenerFetch } from "@/lib/api-base-url";
import { isMaintenanceMessage, toUserFacingErrorMessage } from "@/lib/debug-mode";
import { toggleTrackSave } from "@/lib/api/social-dashboard";
import { authHref } from "@/lib/auth-links";
import { getPublicTracksApiBaseUrl, mapTrackDetailItem, mapTrackListItem, type TrackDetailItem, type TrackListItem } from "@/lib/api/tracks";


const waveBars = heights.slice(0, 64);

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

type TrackDetailPageProps = {
  slug?: string;
  track?: TrackDetailItem;
  relatedTracks?: TrackListItem[];
  errorMessage?: string;
  /** The track's artist, already loaded on the server. */
  initialArtist?: ArtistDetailItem;
};

type TrackComment = {
  id: string;
  authorId?: string;
  authorUsername?: string;
  author: string;
  body: string;
  createdAt: string;
};

export function TrackDetailPage({ slug, track: initialTrack, relatedTracks: initialRelatedTracks = [], errorMessage: initialErrorMessage, initialArtist }: TrackDetailPageProps) {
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
    toggleTrack,
    seek,
  } = usePlayer();

  const [track, setTrack] = useState<TrackDetailItem | null>(initialTrack ?? null);
  const [relatedTracks, setRelatedTracks] = useState<TrackListItem[]>(initialRelatedTracks);
  const [errorMessage, setErrorMessage] = useState<string | null>(initialErrorMessage ?? null);
  const [isLoading, setIsLoading] = useState(!initialTrack);
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(initialTrack?.likes ?? 0);
  const [saved, setSaved] = useState(false);
  const [invite, setInvite] = useState(false);
  const [comments, setComments] = useState<TrackComment[]>([]);
  const [lyrics, setLyrics] = useState<string | null>(null);
  const [lyricsLines, setLyricsLines] = useState<LyricsLine[] | null>(null);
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
  const [artistAvatarUrl, setArtistAvatarUrl] = useState<string | null>(initialArtist ? initialArtist.avatar_url.medium || initialArtist.avatar_url.small || null : null);
  const [artistDetail, setArtistDetail] = useState<ArtistDetailItem | null>(initialArtist ?? null);
  const t = useLecteurTheme(isDark);

  const isCurrentTrack = currentTrackId === track?.id;
  const isPlaying = isCurrentTrack && playerIsPlaying;
  const progress = isCurrentTrack ? playerProgress : 0;

  const copy = locale === "fr"
    ? {
        back: "Retour aux titres",
        about: "L'histoire derrière ce son",
        aboutPending: "L'artiste n'a pas encore raconté l'histoire de ce titre.",
        artists: "Artistes",
        createdAt: "Sortie le",
        genre: "Genre",
        tags: "Tags",
        comments: "Commentaires",
        by: "Par",
        play: "Lire",
        pause: "Pause",
        listen: "Écouter",
        lyrics: "Paroles",
        lyricsPending: "Les paroles s'afficheront quand l'artiste aura donné son accord pour la transcription.",
        onRelease: "Sur",
        moreFrom: "Plus de",
        progressLabel: "Avancement du titre",
        share: "Partager",
        download: "Télécharger",
        repost: "Repost",
        save: "Sauvegarder",
        saved: "Sauvegarde",
        likes: "likes",
        saves: "saves",
        like: "Like",
        related: "Titres liés",
        open: "Ouvrir",
        mute: "Couper le son",
        unmute: "Remettre le son",
        addComment: "Ajouter un commentaire",
        commentPlaceholder: "Écrivez votre commentaire ici...",
        publishComment: "Publier le commentaire",
        saveComment: "Enregistrer",
        deleteComment: "Supprimer",
        editComment: "Modifier",
        cancelEdit: "Annuler",
        signInToInteract: "Connectez-vous pour liker ce titre et rejoindre la conversation.",
        inviteTitle: "Crée ton compte pour sauvegarder ce son",
        inviteText: "Retrouve tes sons préférés, like-les et rejoins la conversation. C'est gratuit.",
        inviteSignUp: "Créer un compte",
        inviteSignIn: "J'ai déjà un compte",
        noComments: "Aucun commentaire pour le moment. Lancez la discussion.",
        commentErrorGeneric: "Impossible de publier le commentaire.",
        commentAuthError: "Reconnectez-vous pour publier un commentaire.",
        commentUpdateError: "Impossible de modifier le commentaire.",
        commentDeleteError: "Impossible de supprimer le commentaire.",
        likeErrorGeneric: "Impossible de mettre à jour le like.",
        likeAuthError: "Reconnectez-vous pour liker ce titre.",
        saveErrorGeneric: "Impossible de mettre à jour la sauvegarde.",
        saveAuthError: "Reconnectez-vous pour sauvegarder ce titre.",
        preview: "Preview",
        playbackDisabled: "Ce morceau est externe. La lecture audio locale est désactivée.",
        embeddedPlayerAvailable: "Lecteur embarqué disponible ci-dessous.",
        embeddedPlayerInGlobal: "Lecture via player.",
        playInPlayer: "Lire dans le player",
        playingInPlayer: "En lecture dans le player",
        openSource: "Ouvrir la source",
        externalLinks: "Liens plateforme",
        redirect: "Redirect",
        embedUnavailable: "Aucun player embarqué disponible pour cette plateforme.",
      }
    : {
        back: "Back to tracks",
        about: "The story behind this song",
        aboutPending: "The artist has not told the story of this track yet.",
        artists: "Artists",
        createdAt: "Released",
        genre: "Genre",
        tags: "Tags",
        comments: "Comments",
        by: "By",
        play: "Play",
        pause: "Pause",
        listen: "Play",
        lyrics: "Lyrics",
        lyricsPending: "Lyrics will appear once the artist has agreed to the transcription.",
        onRelease: "On",
        moreFrom: "More from",
        progressLabel: "Track progress",
        share: "Share",
        download: "Download",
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
        inviteTitle: "Create an account to save this track",
        inviteText: "Keep your favourite tracks, like them and join the conversation. It's free.",
        inviteSignUp: "Create an account",
        inviteSignIn: "I already have an account",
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
    setSaved(false);
  }, [track, user]);

  useEffect(() => {
    if (initialArtist) return;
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
        setArtistDetail(artist);
        setArtistAvatarUrl(artist.avatar_url.medium || artist.avatar_url.small || null);
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }

        setArtistAvatarUrl(null);
      });

    return () => controller.abort();
  }, [track?.user.username, initialArtist]);

  // Lyrics are public only once the artist validated them; anything else keeps the placeholder.
  useEffect(() => {
    const apiBaseUrl = getPublicTracksApiBaseUrl();
    const slug = track?.slug;
    if (!slug || !apiBaseUrl) return;
    const controller = new AbortController();
    listenerFetch(`${apiBaseUrl}/tracks/${slug}/lyrics`, { headers: { Accept: "application/json" }, signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((payload: { lyrics?: unknown; lines?: unknown } | null) => {
        setLyrics(typeof payload?.lyrics === "string" && payload.lyrics.trim() ? payload.lyrics : null);
        setLyricsLines(Array.isArray(payload?.lines) ? payload.lines.filter((l): l is LyricsLine => typeof l?.text === "string" && (l.t === null || typeof l.t === "number")) : null);
      })
      .catch(() => undefined);
    return () => controller.abort();
  }, [track?.slug]);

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
        title={locale === "fr" ? "Ce titre revient dans un instant." : "This track will be right back."}
        description={locale === "fr"
          ? "On n’arrive pas à charger ce titre pour le moment. Recharge la page dans quelques secondes."
          : "We cannot load this track right now. Reload the page in a few seconds."}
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

  const currentSeconds = isCurrentTrack ? Math.round(playerCurrentTime) : 0;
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


  const handleToggleLike = () => {
    if (!user) {
      return;
    }
    const apiBaseUrl = getPublicTracksApiBaseUrl();

    if (!apiBaseUrl || !user) {
      setLikeError(copy.likeAuthError);
      return;
    }

    setIsSubmittingLike(true);
    setLikeError("");

    void authedFetch(`${apiBaseUrl}/tracks/${track.slug}/like`, {
      method: liked ? "DELETE" : "POST",
      headers: {
        Accept: "application/json",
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

    if (!apiBaseUrl || !user) {
      setCommentError(copy.commentAuthError);
      return;
    }

    setIsSubmittingComment(true);
    setCommentError("");

    void authedFetch(`${apiBaseUrl}/tracks/${track.slug}/comments`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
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

    if (!apiBaseUrl || !user) {
      setCommentError(copy.commentAuthError);
      return;
    }

    setCommentActionId(comment.id);
    setCommentError("");

    void authedFetch(`${apiBaseUrl}/tracks/${track.slug}/comments/${comment.id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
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

    if (!apiBaseUrl || !user) {
      setCommentError(copy.commentAuthError);
      return;
    }

    setCommentActionId(comment.id);
    setCommentError("");

    void authedFetch(`${apiBaseUrl}/tracks/${track.slug}/comments/${comment.id}`, {
      method: "DELETE",
      headers: {
        Accept: "application/json",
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


  const durationSeconds = isCurrentTrack && playerDuration > 0 ? Math.round(playerDuration) : track.duration ?? 0;
  const releaseTitle = track.release_title ?? "";
  const release = artistDetail?.releases.find((item) => item.title === releaseTitle) ?? null;
  const releaseTracks = releaseTitle ? (artistDetail?.tracks ?? []).filter((item) => item.release_title === releaseTitle) : [];
  const moreTracks = (artistDetail?.tracks ?? []).filter((item) => item.slug !== track.slug && item.release_title !== releaseTitle).slice(0, 10);
  const guests = track.description.replace(/^avec\s+/i, "").replace(/\.$/, "").trim();
  const hasGuests = /^avec\s+/i.test(track.description);
  const releaseYear = (track.createdAt || "").slice(0, 4);
  const artistHref = `/artists/${track.user.username}`;

  return (
    <main className={t.page}>
      <NavbarSection />

      <section className="mx-auto max-w-6xl px-4 pt-6 sm:px-8">
        <BackLink href="/tracks" label={copy.back} isDark={isDark} />
        <div className="mt-6 grid grid-cols-1 items-end gap-6 sm:grid-cols-[minmax(0,16rem)_minmax(0,1fr)] lg:grid-cols-[minmax(0,18rem)_minmax(0,1fr)] lg:gap-10">
          <ImageWithFallback
            src={track.cover_url.cropped_image || track.cover_url.large}
            alt=""
            width={576}
            height={576}
            sizes="(min-width: 1024px) 18rem, 16rem"
            preload
            fetchPriority="high"
            className="aspect-square w-full max-w-[16rem] rounded-2xl object-cover shadow-[0_26px_70px_rgba(0,0,0,0.45)] sm:max-w-none"
          />
          <div className="min-w-0">
            <MonoLabel isDark={isDark}>{[locale === "fr" ? "Titre" : "Track", releaseTitle && releaseTitle !== track.title ? releaseTitle : "", releaseYear].filter(Boolean).join(" · ")}</MonoLabel>
            <h1 className="mt-2 rg-title-md">{track.title}</h1>
            <p className="mt-3 flex flex-wrap items-center gap-2 text-sm">
              <ImageWithFallback src={displayedArtistAvatar} alt="" width={28} height={28} className="h-7 w-7 rounded-full object-cover" />
              <Link href={artistHref} className="font-semibold hover:underline">{track.user.full_name || track.user.username}</Link>
              {hasGuests ? <span className={t.muted}>{locale === "fr" ? "avec" : "with"} <span className="font-semibold text-current">{guests}</span></span> : null}
              {track.duration ? <span className={t.muted}>· {formatDuration(track.duration)}</span> : null}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <BigPlayButton playing={isPlaying} onClick={handleTogglePlayback} label={isPlaying ? copy.pause : `${copy.listen} ${track.title}`} />
              <PlatformButtons links={track.external_links} isDark={isDark} />
              <ShareButton isDark={isDark} label={copy.share} copiedLabel={locale === "fr" ? "Lien copié" : "Copied!"} className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-5 text-sm font-semibold transition ${t.ghost}`} />
              {track.download_url ? (
                <a href={track.download_url} download className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-5 text-sm font-semibold transition ${t.ghost}`}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4" aria-hidden="true"><path d="M12 3v12" /><path d="m7 10 5 5 5-5" /><path d="M4 20h16" /></svg>
                  {copy.download}
                </a>
              ) : null}
              {/* Shown to everyone: a visitor who taps them is invited to create an account instead. */}
              <>
                  <button type="button" onClick={user ? handleToggleLike : () => setInvite(true)} disabled={isSubmittingLike} aria-pressed={liked} className={`min-h-11 rounded-full border px-4 text-sm font-semibold transition disabled:opacity-50 ${liked ? t.pillOn : t.ghost}`}>
                    {copy.like} · {likeCount}
                  </button>
                  <button type="button" onClick={user ? () => void handleToggleSave() : () => setInvite(true)} disabled={isSubmittingSave} aria-pressed={saved} className={`min-h-11 rounded-full border px-4 text-sm font-semibold transition disabled:opacity-50 ${saved ? t.pillOn : t.ghost}`}>
                    {saved ? copy.saved : copy.save}
                  </button>
              </>
            </div>
            {invite && !user ? (
              <div role="status" className={`mt-4 max-w-xl rounded-2xl border p-4 ${t.ghost}`}>
                <p className="text-sm font-semibold">{copy.inviteTitle}</p>
                <p className={`mt-1 text-sm ${t.muted}`}>{copy.inviteText}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Link href={authHref("sign_up", `/tracks/${track.slug}`)} className="inline-flex min-h-11 items-center rounded-full bg-brand-500 px-5 text-sm font-semibold text-[#0f1a00]">{copy.inviteSignUp}</Link>
                  <Link href={authHref("sign_in", `/tracks/${track.slug}`)} className={`inline-flex min-h-11 items-center rounded-full border px-5 text-sm font-semibold ${t.ghost}`}>{copy.inviteSignIn}</Link>
                </div>
              </div>
            ) : null}
            {likeError || saveError ? <p className="mt-2 text-xs text-red-400">{likeError || saveError}</p> : null}
            <div className={`mt-5 grid max-w-xl grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 font-mono text-xs tabular-nums ${t.muted}`}>
              <span>{formatDuration(currentSeconds) || "0:00"}</span>
              {/* The bars are the homepage's wave; the slider on top of them stays the real control, for keyboard and screen readers. */}
              <div className="relative h-12 rounded focus-within:outline focus-within:outline-2 focus-within:outline-offset-4 focus-within:outline-brand-500">
                <div aria-hidden="true" className="flex h-full items-center gap-[2px]">
                  {waveBars.map((height, index) => (
                    <span
                      key={index}
                      className={`min-w-0 flex-1 rounded-full transition-colors ${(index / waveBars.length) * 100 < progress ? "bg-brand-500" : isDark ? "bg-white/20" : "bg-black/15"}`}
                      style={{ height: `${Math.round(height * 100)}%` }}
                    />
                  ))}
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={0.1}
                  value={progress}
                  onChange={(event) => handleSeek(Number(event.target.value))}
                  aria-label={copy.progressLabel}
                  className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                />
              </div>
              <span>{formatDuration(durationSeconds) || "–:––"}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-4 pb-12 pt-10 sm:px-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-14">
        <div className="contents lg:block lg:space-y-10">
          <TrackCredits artist={{ name: track.user.full_name || track.user.username, username: track.user.username }} credits={track.credits} locale={locale} isDark={isDark} />

          <div>
            <SectionTitle>{copy.about}</SectionTitle>
            {track.description && !hasGuests ? (
              <p className="mt-4 max-w-prose border-l-[3px] border-brand-500 pl-4 text-lg leading-8">{track.description}</p>
            ) : (
              <div className="mt-4"><StatusBox isDark={isDark}>{copy.aboutPending}</StatusBox></div>
            )}
          </div>

          <div className="order-2 lg:order-none">
            <SectionTitle>{copy.comments}</SectionTitle>
            {user ? (
              <div className="mt-4 space-y-4">
                <div>
                  <label htmlFor="track-comment" className="text-sm font-semibold">{copy.addComment}</label>
                  <textarea
                    id="track-comment"
                    value={commentBody}
                    onChange={(event) => setCommentBody(event.target.value)}
                    placeholder={copy.commentPlaceholder}
                    className={`mt-2 min-h-24 w-full rounded-2xl border px-4 py-3 text-sm outline-none transition ${isDark ? "border-white/10 bg-zinc-900/70 placeholder:text-zinc-500 focus:border-white/30" : "border-stone-300 bg-white placeholder:text-stone-400 focus:border-stone-500"}`}
                  />
                  {commentError ? <p className="mt-2 text-xs text-red-400">{commentError}</p> : null}
                  <div className="mt-3 flex justify-end">
                    <button type="button" onClick={handleCommentSubmit} disabled={!commentBody.trim() || isSubmittingComment} className="min-h-11 rounded-full bg-brand-500 px-5 text-sm font-semibold text-[#0f1a00] transition disabled:opacity-40">
                      {isSubmittingComment ? (locale === "fr" ? "Envoi…" : "Posting…") : copy.publishComment}
                    </button>
                  </div>
                </div>
                {comments.length > 0 ? (
                  <ul className="space-y-3">
                    {comments.map((comment) => (
                      <li key={comment.id} className={`border-b pb-3 ${t.line}`}>
                        <div className="flex items-center justify-between gap-4">
                          <p className="text-sm font-semibold">{comment.author}</p>
                          <p className={`text-xs ${t.muted}`}>{formatCommentDateTime(comment.createdAt)}</p>
                        </div>
                        {editingCommentId === comment.id ? (
                          <div className="mt-2 space-y-2">
                            <textarea
                              aria-label={copy.editComment}
                              value={editingCommentBody}
                              onChange={(event) => setEditingCommentBody(event.target.value)}
                              className={`min-h-20 w-full rounded-2xl border px-4 py-3 text-sm outline-none ${isDark ? "border-white/10 bg-zinc-900/70" : "border-stone-300 bg-white"}`}
                            />
                            <div className="flex justify-end gap-2">
                              <button type="button" onClick={handleCancelEditComment} className={`min-h-11 rounded-full border px-4 text-xs font-semibold ${t.ghost}`}>{copy.cancelEdit}</button>
                              <button type="button" onClick={() => handleSaveComment(comment)} disabled={!editingCommentBody.trim() || commentActionId === comment.id} className="min-h-11 rounded-full bg-brand-500 px-4 text-xs font-semibold text-[#0f1a00] disabled:opacity-40">{copy.saveComment}</button>
                            </div>
                          </div>
                        ) : (
                          <p className={`mt-1 text-sm leading-7 ${isDark ? "text-zinc-300" : "text-stone-700"}`}>{comment.body}</p>
                        )}
                        {isCommentOwner(comment) && editingCommentId !== comment.id ? (
                          <div className="mt-1 flex justify-end gap-2">
                            <button type="button" onClick={() => handleStartEditComment(comment)} className={`min-h-11 inline-flex items-center gap-1.5 px-2 text-xs font-semibold ${t.muted}`}><EditIcon />{copy.editComment}</button>
                            <button type="button" onClick={() => handleDeleteComment(comment)} disabled={commentActionId === comment.id} className="min-h-11 inline-flex items-center gap-1.5 px-2 text-xs font-semibold text-red-400 disabled:opacity-50"><TrashIcon />{copy.deleteComment}</button>
                          </div>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className={`text-sm ${t.muted}`}>{copy.noComments}</p>
                )}
              </div>
            ) : (
              <p className={`mt-4 text-sm ${t.muted}`}>
                {copy.signInToInteract}{" "}
                <Link href={authHref("sign_in", `/tracks/${track.slug}`)} className="font-semibold text-brand-500 hover:underline">{locale === "fr" ? "Se connecter" : "Log in"}</Link>
              </p>
            )}
          </div>
        </div>

        <aside className="contents lg:block lg:space-y-10">
          {/* Lyrics sit beside the title on a wide screen and are never poured out at once: the box scrolls, and follows the sound when the lines are timed. */}
          <div className="order-1 min-w-0 lg:order-none">
            <SectionTitle>{copy.lyrics}</SectionTitle>
            {lyrics && lyricsLines?.length ? (
              <SyncedLyrics lines={lyricsLines} time={playerCurrentTime} live={isCurrentTrack} isDark={isDark}
                onSeek={(seconds) => (isCurrentTrack && playerDuration > 0 ? seek((seconds / playerDuration) * 100) : toggleTrack(track))} />
            ) : lyrics ? (
              <p style={{ fontFamily: 'var(--font-archivo), "Arial Black", sans-serif' }} className="mt-4 max-h-[26rem] max-w-prose overflow-y-auto overscroll-contain whitespace-pre-line pr-2 text-lg uppercase leading-8 tracking-wide">{lyrics}</p>
            ) : (
              <div className="mt-4"><StatusBox isDark={isDark}>{copy.lyricsPending}</StatusBox></div>
            )}
          </div>

          {releaseTracks.length > 1 ? (
            <div className="order-3 min-w-0 lg:order-none">
              <SectionTitle>{copy.onRelease} {release?.title ?? releaseTitle}</SectionTitle>
              <div className="mt-4">
                <TrackRows tracks={releaseTracks} isDark={isDark} showCover={false} labels={copy} subtitle={(item) => item.user.full_name || ""} />
              </div>
              {release ? <Link href={`/releases/${release.slug}`} className={`mt-3 inline-flex min-h-11 items-center text-sm font-semibold hover:underline ${t.muted}`}>{releaseKindLabel(release.kind)} · {release.title} →</Link> : null}
            </div>
          ) : null}
        </aside>
      </section>

      {moreTracks.length > 0 || relatedTracks.length > 0 ? (
        <section className="mx-auto max-w-6xl px-4 pb-14 sm:px-8">
          <SectionTitle>{moreTracks.length > 0 ? `${copy.moreFrom} ${track.user.full_name || track.user.username}` : copy.related}</SectionTitle>
          <div className="mt-4">
            <CoverRail
              isDark={isDark}
              label={copy.related}
              items={(moreTracks.length > 0 ? moreTracks : relatedTracks).map((item) => ({
                key: item.slug,
                href: `/tracks/${item.slug}`,
                title: item.title,
                subtitle: item.release_title && item.release_title !== item.title ? item.release_title : item.user.full_name || item.user.username,
                cover: item.cover_url.medium,
              }))}
            />
          </div>
        </section>
      ) : null}

      <FooterSection />
    </main>
  );
}
