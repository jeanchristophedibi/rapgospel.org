"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { useInAppNotifications } from "@/components/notifications/in-app-notification-provider";
import { ImageWithFallback } from "@/components/ui/image-with-fallback";
import { usePreferences } from "@/components/ui/preferences-provider";
import { getBackendAuthToken } from "@/lib/auth-token";
import { fetchManagedTracks } from "@/lib/api/dashboard-pages";
import {
  fetchDashboardFollowingArtists,
  fetchDashboardSavedEvents,
  fetchDashboardSavedPlaylists,
  fetchDashboardSavedTracks,
  fetchDashboardSummary,
  type DashboardSummary,
} from "@/lib/api/social-dashboard";
import type { ArtistListItem } from "@/lib/api/artists";
import type { EventListItem } from "@/lib/api/events";
import type { PlaylistListItem } from "@/lib/api/playlists";
import type { TrackListItem } from "@/lib/api/tracks";
import { canManageArtistPanel, type SessionUser } from "@/lib/auth-constants";
import { listenerFetch } from "@/lib/api-base-url";

function BellIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  );
}

function ArrowRightIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-3.5 w-3.5">
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  );
}

type DashboardProfile = "user" | "artist" | "organizer";
type RoleRequestTarget = "artist" | "event_organizer";
type RoleRequestStatus = "pending" | "approved" | "rejected";
type RoleRequest = {
  id: string;
  target_role: RoleRequestTarget;
  status: RoleRequestStatus;
  motivation: string | null;
  admin_note: string | null;
  requested_at: string;
  reviewed_at: string | null;
  requested_catalog_artist?: {
    id: string;
    username: string;
    name: string;
  } | null;
};

export type DashboardOverviewInitialData = {
  summary: DashboardSummary | null;
  savedTracks: TrackListItem[];
  savedPlaylists: PlaylistListItem[];
  savedEvents: EventListItem[];
  followingArtists: ArtistListItem[];
  roleRequests: RoleRequest[];
};

const API_BASE_URL = process.env.NEXT_PUBLIC_RAPGOSPEL_API_URL?.replace(/\/+$/, "") ?? "";

function fmtCount(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}

type StatItem = { label: string; value: string; sub: string };

function buildDashboardStats(
  summary: DashboardSummary | null,
  profile: DashboardProfile,
  fallback: StatItem[],
  fr: boolean,
): StatItem[] {
  if (!summary) return fallback;
  if (profile === "user") {
    return [
      { label: fr ? "Commandes" : "Orders", value: String(summary.orders_count), sub: fr ? "total" : "all time" },
      { label: fr ? "Billets" : "Tickets", value: String(summary.tickets_count), sub: fr ? "actifs" : "active" },
      { label: fr ? "Tracks sauvegardés" : "Saved tracks", value: String(summary.saved_tracks_count), sub: fr ? "dans ta liste" : "in your list" },
      { label: fr ? "Téléchargements" : "Downloads", value: String(summary.downloads_count), sub: fr ? "total" : "all time" },
    ];
  }
  if (profile === "artist") {
    return [
      { label: fr ? "Écoutes" : "Listens", value: fmtCount(summary.listens_count), sub: fr ? "total" : "all time" },
      { label: fr ? "Abonnés" : "Followers", value: fmtCount(summary.followers_count), sub: fr ? "abonnés" : "followers" },
      { label: fr ? "Abonnements" : "Following", value: String(summary.following_count), sub: fr ? "artistes" : "artists" },
      { label: fr ? "Tracks sauvegardés" : "Saved tracks", value: String(summary.saved_tracks_count), sub: fr ? "sauvegardés" : "saved" },
    ];
  }
  // organizer
  return [
    { label: fr ? "Commandes" : "Orders", value: String(summary.orders_count), sub: fr ? "total" : "all time" },
    { label: fr ? "Billets" : "Tickets", value: String(summary.tickets_count), sub: fr ? "vendus" : "sold" },
    { label: fr ? "Écoutes" : "Listens", value: fmtCount(summary.listens_count), sub: fr ? "total" : "all time" },
    { label: fr ? "Abonnés" : "Followers", value: fmtCount(summary.followers_count), sub: fr ? "abonnés" : "followers" },
  ];
}

function countWords(value: string) {
  return value.trim().split(/\s+/).filter(Boolean).length;
}

export function DashboardOverviewPage({
  user,
  initialData,
}: {
  user: SessionUser;
  initialData?: DashboardOverviewInitialData | null;
}) {
  const { theme, locale } = usePreferences();
  const { notifications } = useInAppNotifications();
  const isDark = theme === "dark";
  const [roleRequests, setRoleRequests] = useState<RoleRequest[]>(initialData?.roleRequests ?? []);
  const [roleRequestsLoading, setRoleRequestsLoading] = useState(false);
  const [roleRequestsError, setRoleRequestsError] = useState<string | null>(null);
  const [submittingRole, setSubmittingRole] = useState<RoleRequestTarget | null>(null);
  const [selectedUpgradeRole, setSelectedUpgradeRole] = useState<RoleRequestTarget>("artist");
  const [motivation, setMotivation] = useState<Record<RoleRequestTarget, string>>({
    artist: "",
    event_organizer: "",
  });
  const [catalogArtistUsername, setCatalogArtistUsername] = useState("");
  const [summary, setSummary] = useState<DashboardSummary | null>(initialData?.summary ?? null);
  const [savedTracks, setSavedTracks] = useState<TrackListItem[]>(initialData?.savedTracks ?? []);
  const [savedPlaylists, setSavedPlaylists] = useState<PlaylistListItem[]>(initialData?.savedPlaylists ?? []);
  const [savedEvents, setSavedEvents] = useState<EventListItem[]>(initialData?.savedEvents ?? []);
  const [followingArtists, setFollowingArtists] = useState<ArtistListItem[]>(initialData?.followingArtists ?? []);
  const hasArtistPanelAccess = canManageArtistPanel(user);
  const dashboardProfile: DashboardProfile = hasArtistPanelAccess
    ? user.role === "event_organizer" || user.role === "admin"
      ? "organizer"
      : "artist"
    : "user";

  const copy = locale === "fr"
    ? {
        overview: "Vue d'ensemble",
        notifications: "Notifications",
        following: "Abonnements",
        savedPlaylists: "Playlists sauvegardees",
        emptySavedPlaylists: "Aucune playlist sauvegardee pour le moment.",
        upgradeLabel: "Evolution",
        upgradeTitle: "Passez au niveau createur",
        upgradeSub: "Demandez l'ouverture de votre espace artiste ou organisateur pour publier des contenus et gerer vos activites.",
        becomeArtist: "Devenir artiste",
        becomeOrganizer: "Devenir organisateur",
        upgradeArtistSub: "Publiez vos morceaux, sorties et produits.",
        upgradeOrganizerSub: "Creez vos evenements, billets et lives.",
        motivationArtist: "Pourquoi souhaitez-vous devenir artiste ?",
        motivationOrganizer: "Pourquoi souhaitez-vous devenir organisateur ?",
        catalogArtistLabel: "Username de votre profil deja visible sur la plateforme",
        catalogArtistHelp: "Si ton profil artiste existe deja sur RapGospel, entre ton username pour le reclamer. Sinon laisse vide et un nouveau profil sera cree apres validation.",
        submitRequest: "Envoyer la demande",
        minWords: "Minimum 10 mots requis.",
        loadingRequests: "Chargement des demandes...",
        roleRequestError: "Impossible de charger les demandes de role.",
        requestSubmitted: "Demande envoyee.",
        pendingLabel: "En attente",
        approvedLabel: "Approuvee",
        rejectedLabel: "Rejetee",
        alreadyPendingArtist: "Une demande artiste est deja en attente.",
        alreadyPendingOrganizer: "Une demande organisateur est deja en attente.",
        requestedCatalogArtist: "Profil catalogue reclame",
        reviewNote: "Note admin",
        downloaded: "Telecharge",
        available: "Disponible",
        live: "Live",
        ticket: "Billet",
        attentionTitle: "Ce qui demande votre attention",
        notificationsEmpty: "Aucune notification pour le moment.",
        followers: "abonnes",
        quickPublish: "Publication rapide",
        quickTitle: "Que souhaitez-vous publier ?",
        start: "Commencer",
        modes: {
          user: {
            overviewTitle: "Commandes, billets et activite",
            overviewSub: "Retrouvez vos achats, acces evenements, musiques sauvegardees et raccourcis.",
            purchases: "Achats recents",
            openStore: "Parcourir le catalogue",
            tickets: "Mes billets",
            reviewEvents: "Voir les evenements",
        followingTitle: "Artistes que vous suivez",
            playlists: "Playlists sauvegardees",
            stats: [
              { label: "Orders", value: "12", sub: "+2 this week" },
              { label: "Tickets", value: "4", sub: "2 upcoming" },
              { label: "Saved tracks", value: "28", sub: "3 new" },
              { label: "Downloads", value: "9", sub: "all time" },
            ],
          },
          artist: {
            overviewTitle: "Brouillons, sorties et audience",
            overviewSub: "Passez du role d'utilisateur a celui d'artiste pour gerer vos morceaux, vos previews et vos prochaines publications.",
            purchases: "Mes tracks en cours",
            openStore: "Publier un son",
            tickets: "Mes prochaines sorties",
            playlists: "Collections a suivre",
            reviewEvents: "Ouvrir tracks",
            followingTitle: "Audience et collaborateurs",
            stats: [
              { label: "Drafts", value: "3", sub: "2 ready" },
              { label: "Published", value: "11", sub: "+1 this month" },
              { label: "Followers", value: "1.2K", sub: "+84 this week" },
              { label: "Reposts", value: "96", sub: "all time" },
            ],
          },
          organizer: {
            overviewTitle: "Planning, tickets et lives",
            overviewSub: "Passez en mode organisateur pour suivre vos evenements, la capacite, les acces lives et les prochaines activations.",
            purchases: "Events a piloter",
            openStore: "Creer un evenement",
            tickets: "Tickets et live access",
            playlists: "Collections a suivre",
            reviewEvents: "Ouvrir agenda",
            followingTitle: "Hosts et artistes confirmes",
            stats: [
              { label: "Upcoming", value: "4", sub: "next 30 days" },
              { label: "Tickets sold", value: "182", sub: "+27 today" },
              { label: "Live viewers", value: "640", sub: "last stream" },
              { label: "Venues", value: "3", sub: "active" },
            ],
          },
        },
      }
    : {
        overview: "Overview",
        notifications: "Notifications",
        following: "Following",
        savedPlaylists: "Saved playlists",
        emptySavedPlaylists: "No saved playlists yet.",
        upgradeLabel: "Upgrade",
        upgradeTitle: "Move into creator mode",
        upgradeSub: "Request artist or organizer access to publish content and manage your activity on the platform.",
        becomeArtist: "Become an artist",
        becomeOrganizer: "Become an organizer",
        upgradeArtistSub: "Publish tracks, releases, and products.",
        upgradeOrganizerSub: "Create events, tickets, and live sessions.",
        motivationArtist: "Why do you want to become an artist?",
        motivationOrganizer: "Why do you want to become an organizer?",
        catalogArtistLabel: "Username of your existing public profile",
        catalogArtistHelp: "If your artist profile already exists on RapGospel, enter its username to claim it. Otherwise leave it empty and a new profile will be created after approval.",
        submitRequest: "Submit request",
        minWords: "Minimum 10 words required.",
        loadingRequests: "Loading role requests...",
        roleRequestError: "Unable to load role requests.",
        requestSubmitted: "Request submitted.",
        pendingLabel: "Pending",
        approvedLabel: "Approved",
        rejectedLabel: "Rejected",
        alreadyPendingArtist: "An artist request is already pending.",
        alreadyPendingOrganizer: "An organizer request is already pending.",
        requestedCatalogArtist: "Claimed catalog profile",
        reviewNote: "Admin note",
        downloaded: "Downloaded",
        available: "Available",
        live: "Live",
        ticket: "Ticket",
        attentionTitle: "What needs attention",
        notificationsEmpty: "No notification right now.",
        followers: "followers",
        quickPublish: "Quick publish",
        quickTitle: "What do you want to publish?",
        start: "Start",
        modes: {
          user: {
            overviewTitle: "Orders, tickets & listening",
            overviewSub: "Your purchases, event access, saved music, and quick links into the platform.",
            purchases: "Recent purchases",
            openStore: "Browse catalog",
            tickets: "My tickets & live access",
            reviewEvents: "Review events",
        followingTitle: "Artists you follow",
            playlists: "Saved playlists",
            stats: [
              { label: "Orders", value: "12", sub: "+2 this week" },
              { label: "Tickets", value: "4", sub: "2 upcoming" },
              { label: "Saved tracks", value: "28", sub: "3 new" },
              { label: "Downloads", value: "9", sub: "all time" },
            ],
          },
          artist: {
            overviewTitle: "Drafts, releases & audience",
            overviewSub: "Switch into artist mode to manage your tracks, previews, and next publishing moves.",
            purchases: "Tracks in progress",
            openStore: "Publish a track",
            tickets: "Upcoming releases",
            playlists: "Collections to watch",
            reviewEvents: "Open tracks",
            followingTitle: "Audience & collaborators",
            stats: [
              { label: "Drafts", value: "3", sub: "2 ready" },
              { label: "Published", value: "11", sub: "+1 this month" },
              { label: "Followers", value: "1.2K", sub: "+84 this week" },
              { label: "Reposts", value: "96", sub: "all time" },
            ],
          },
          organizer: {
            overviewTitle: "Planning, tickets & live ops",
            overviewSub: "Switch into organizer mode to track events, capacity, live access, and the next launch windows.",
            purchases: "Events to run",
            openStore: "Create an event",
            tickets: "Tickets & live access",
            playlists: "Collections to watch",
            reviewEvents: "Open calendar",
            followingTitle: "Hosts & confirmed artists",
            stats: [
              { label: "Upcoming", value: "4", sub: "next 30 days" },
              { label: "Tickets sold", value: "182", sub: "+27 today" },
              { label: "Live viewers", value: "640", sub: "last stream" },
              { label: "Venues", value: "3", sub: "active" },
            ],
          },
        },
      };

  const card = isDark
    ? "rounded-[1.75rem] border border-white/10 bg-zinc-950/85 p-6"
    : "rounded-[1.75rem] border border-stone-200 bg-white p-6";
  const innerCard = isDark
    ? "rounded-[1.25rem] border border-white/10 bg-black/35 p-4"
    : "rounded-[1.25rem] border border-stone-200 bg-stone-50 p-4";
  const subLabel = isDark
    ? "text-xs uppercase tracking-[0.18em] text-zinc-500"
    : "text-xs uppercase tracking-[0.18em] text-stone-400";
  const muted = isDark ? "text-zinc-400" : "text-stone-500";
  const mutedSm = isDark ? "text-zinc-500" : "text-stone-400";
  const activeMode = copy.modes[dashboardProfile];
  const primaryLink = dashboardProfile === "artist" ? "/tracks/new" : dashboardProfile === "organizer" ? "/events/new" : "/tracks";
  const secondaryLink = dashboardProfile === "artist" ? "/tracks" : "/events";
  const primaryItems = savedTracks;
  const secondaryItems = savedEvents;
  const playlistItems = savedPlaylists;
  const artistItems = followingArtists;

  const beatstoreBridge = locale === "fr"
    ? {
        label: "Beatstore",
        title: "La vente de beats est separee du web listening.",
        body: "Pour vendre des licences, packs ou services producer, basculez vers l'app beatstore. Le web reste concentre sur l'ecoute, les playlists, les artistes et les evenements.",
        cta: "Ouvrir le beatstore",
      }
    : {
        label: "Beatstore",
        title: "Beat licensing is separated from the listening web app.",
        body: "Use the dedicated beatstore app for beat licenses, producer packs, and services. This web app stays focused on listening, playlists, artists, and events.",
        cta: "Open beatstore",
      };

  const quickActions = [
    {
      href: "/tracks/new",
      label: locale === "fr" ? "Publier un son" : "Publish a track",
      sub: "MP3, WAV, FLAC",
      allowedRoles: ["artist", "admin"],
      allowedProfiles: ["artist"] as DashboardProfile[],
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
          <path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" />
        </svg>
      ),
    },
    {
      href: "/articles/new",
      label: locale === "fr" ? "Écrire un article" : "Write an article",
      sub: locale === "fr" ? "Blog éditorial" : "Editorial blog",
      allowedRoles: ["editor", "admin"],
      allowedProfiles: ["user", "artist", "organizer"] as DashboardProfile[],
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
        </svg>
      ),
    },
    {
      href: "/events/new",
      label: locale === "fr" ? "Créer un événement" : "Create an event",
      sub: locale === "fr" ? "Concert, live, conférence" : "Concert, live, conference",
      allowedRoles: ["artist", "event_organizer", "admin"],
      allowedProfiles: ["organizer", "artist"] as DashboardProfile[],
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
          <rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" />
          <path d="M12 14v4M10 16h4" />
        </svg>
      ),
    },
  ].filter((action) => action.allowedRoles.includes(user.role) && action.allowedProfiles.includes(dashboardProfile));

  useEffect(() => {
    if (initialData) {
      return;
    }

    const token = getBackendAuthToken();

    if (!token) {
      return;
    }

    let cancelled = false;

    const loadDashboardSocial = async () => {
      try {
        const [nextSummary, nextSavedTracks, nextSavedPlaylists, nextSavedEvents, nextFollowingArtists] = await Promise.all([
          fetchDashboardSummary(),
          dashboardProfile === "artist" ? fetchManagedTracks(user.username) : fetchDashboardSavedTracks(),
          fetchDashboardSavedPlaylists(),
          fetchDashboardSavedEvents(),
          fetchDashboardFollowingArtists(),
        ]);

        if (!cancelled) {
          setSummary(nextSummary);
          setSavedTracks(nextSavedTracks);
          setSavedPlaylists(nextSavedPlaylists);
          setSavedEvents(nextSavedEvents);
          setFollowingArtists(nextFollowingArtists);
        }
      } catch {
        if (!cancelled) {
          setSummary(null);
          setSavedTracks([]);
          setSavedPlaylists([]);
          setSavedEvents([]);
          setFollowingArtists([]);
        }
      }
    };

    void loadDashboardSocial();

    return () => {
      cancelled = true;
    };
  }, [dashboardProfile, initialData, user.username]);

  useEffect(() => {
    if (initialData) {
      return;
    }

    if (dashboardProfile !== "user") {
      return;
    }

    const token = getBackendAuthToken();

    if (!API_BASE_URL || !token) {
      setRoleRequestsError(copy.roleRequestError);
      return;
    }

    let cancelled = false;

    const loadRoleRequests = async () => {
      try {
        setRoleRequestsLoading(true);
        setRoleRequestsError(null);

        const response = await listenerFetch(`${API_BASE_URL}/dashboard/role-requests`, {
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        });

        const payload = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(payload?.message ?? copy.roleRequestError);
        }

        if (!cancelled) {
          setRoleRequests(Array.isArray(payload?.data) ? payload.data : []);
        }
      } catch (error) {
        if (!cancelled) {
          setRoleRequestsError(error instanceof Error ? error.message : copy.roleRequestError);
        }
      } finally {
        if (!cancelled) {
          setRoleRequestsLoading(false);
        }
      }
    };

    void loadRoleRequests();

    return () => {
      cancelled = true;
    };
  }, [API_BASE_URL, copy.roleRequestError, dashboardProfile, initialData]);

  const pendingArtistRequest = roleRequests.some((request) => request.target_role === "artist" && request.status === "pending");
  const pendingOrganizerRequest = roleRequests.some((request) => request.target_role === "event_organizer" && request.status === "pending");
  const artistPendingRequest = roleRequests.find((request) => request.target_role === "artist" && request.status === "pending") ?? null;
  const organizerPendingRequest = roleRequests.find((request) => request.target_role === "event_organizer" && request.status === "pending") ?? null;
  const selectedPendingRequest = selectedUpgradeRole === "artist" ? artistPendingRequest : organizerPendingRequest;
  const artistWordCount = countWords(motivation.artist);
  const organizerWordCount = countWords(motivation.event_organizer);

  const formatRequestDate = (value: string | null) => {
    if (!value) {
      return null;
    }

    return new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "en-US", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(value));
  };

  const getStatusLabel = (status: RoleRequestStatus) => {
    if (status === "approved") {
      return copy.approvedLabel;
    }

    if (status === "rejected") {
      return copy.rejectedLabel;
    }

    return copy.pendingLabel;
  };

  const handleRoleRequestSubmit = async (targetRole: RoleRequestTarget) => {
    const token = getBackendAuthToken();

    if (!API_BASE_URL || !token) {
      setRoleRequestsError(copy.roleRequestError);
      return;
    }

    try {
      setSubmittingRole(targetRole);
      setRoleRequestsError(null);

      const response = await listenerFetch(`${API_BASE_URL}/dashboard/role-requests`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          target_role: targetRole,
          motivation: motivation[targetRole],
          ...(targetRole === "artist" && catalogArtistUsername.trim()
            ? { catalog_artist_username: catalogArtistUsername.trim() }
            : {}),
        }),
      });

      const payload = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(payload?.message ?? copy.roleRequestError);
      }

      const createdRequest = payload?.request;

      if (createdRequest) {
        setRoleRequests((current) => [createdRequest, ...current.filter((item) => item.id !== createdRequest.id)]);
      }

      setMotivation((current) => ({ ...current, [targetRole]: "" }));
      if (targetRole === "artist") {
        setCatalogArtistUsername("");
      }
    } catch (error) {
      setRoleRequestsError(error instanceof Error ? error.message : copy.roleRequestError);
    } finally {
      setSubmittingRole(null);
    }
  };

  return (
    <DashboardShell user={user}>
      <div className="space-y-6">
        <section className={`${card} p-5 sm:p-6 md:p-8`}>
          <p className={subLabel}>{copy.overview}</p>
          <h1 className="mt-2 text-2xl font-black tracking-tight sm:text-3xl md:text-4xl">{activeMode.overviewTitle}</h1>
          <p className={`mt-3 max-w-2xl text-sm leading-7 ${muted}`}>{activeMode.overviewSub}</p>

          <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
            {buildDashboardStats(summary, dashboardProfile, activeMode.stats, locale === "fr").map((stat) => (
              <div key={stat.label} className={innerCard}>
                <p className={subLabel}>{stat.label}</p>
                <p className="mt-3 text-3xl font-black tracking-tight">{stat.value}</p>
                <p className={`mt-1 text-xs ${mutedSm}`}>{stat.sub}</p>
              </div>
            ))}
          </div>
        </section>

        {dashboardProfile === "user" ? (
          <section className={`${card} p-5 sm:p-6 md:p-8`}>
            <p className={subLabel}>{copy.upgradeLabel}</p>
            <h2 className="mt-2 text-xl font-black tracking-tight">{copy.upgradeTitle}</h2>
            <p className={`mt-2 max-w-2xl text-sm leading-7 ${muted}`}>{copy.upgradeSub}</p>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setSelectedUpgradeRole("artist")}
                className={selectedUpgradeRole === "artist"
                  ? (isDark
                    ? "inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-black"
                    : "inline-flex items-center gap-2 rounded-full bg-stone-950 px-5 py-3 text-sm font-semibold text-white")
                  : (isDark
                    ? "inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-zinc-200 transition hover:border-white/20 hover:bg-white/10"
                    : "inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white px-5 py-3 text-sm font-semibold text-stone-800 transition hover:border-stone-500")}
              >
                {copy.becomeArtist}
              </button>
              <button
                type="button"
                onClick={() => setSelectedUpgradeRole("event_organizer")}
                className={selectedUpgradeRole === "event_organizer"
                  ? (isDark
                    ? "inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-black"
                    : "inline-flex items-center gap-2 rounded-full bg-stone-950 px-5 py-3 text-sm font-semibold text-white")
                  : (isDark
                    ? "inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-zinc-200 transition hover:border-white/20 hover:bg-white/10"
                    : "inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white px-5 py-3 text-sm font-semibold text-stone-800 transition hover:border-stone-500")}
              >
                {copy.becomeOrganizer}
              </button>
            </div>

            <div className={isDark
              ? "mt-6 rounded-2xl border border-white/10 bg-black/35 p-5"
              : "mt-6 rounded-2xl border border-stone-200 bg-stone-50 p-5"}
            >
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-bold">
                    {selectedUpgradeRole === "artist" ? copy.becomeArtist : copy.becomeOrganizer}
                  </p>
                  <p className={`mt-1 text-xs ${mutedSm}`}>
                    {selectedUpgradeRole === "artist" ? copy.upgradeArtistSub : copy.upgradeOrganizerSub}
                  </p>
                </div>
                <ArrowRightIcon />
              </div>

              {selectedPendingRequest ? (
                <div className={isDark
                  ? "mt-4 rounded-2xl border border-amber-300/20 bg-amber-400/10 px-4 py-4"
                  : "mt-4 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-4"}
                >
                  <p className="text-base font-bold">
                    {selectedUpgradeRole === "artist" ? copy.alreadyPendingArtist : copy.alreadyPendingOrganizer}
                  </p>
                  <p className={`mt-2 text-sm ${muted}`}>
                    {selectedPendingRequest.motivation}
                  </p>
                  {selectedUpgradeRole === "artist" && selectedPendingRequest.requested_catalog_artist ? (
                    <div className={`mt-3 rounded-xl px-3 py-2 text-sm ${isDark ? "bg-white/5 text-zinc-300" : "bg-white text-stone-700"}`}>
                      <span className="font-semibold">{copy.requestedCatalogArtist}: </span>
                      {selectedPendingRequest.requested_catalog_artist.name} (@{selectedPendingRequest.requested_catalog_artist.username})
                    </div>
                  ) : null}
                  <p className={`mt-2 text-xs ${mutedSm}`}>
                    {formatRequestDate(selectedPendingRequest.requested_at)}
                  </p>
                </div>
              ) : selectedUpgradeRole === "artist" ? (
                <>
                  <label className={`mt-4 block text-xs font-semibold uppercase tracking-[0.15em] ${mutedSm}`}>{copy.catalogArtistLabel}</label>
                  <input
                    type="text"
                    value={catalogArtistUsername}
                    onChange={(event) => setCatalogArtistUsername(event.target.value)}
                    placeholder="zion-house"
                    className={isDark
                      ? "mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none transition focus:border-white/30"
                      : "mt-2 w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-950 outline-none transition focus:border-stone-400"}
                  />
                  <p className={`mt-2 text-xs leading-6 ${mutedSm}`}>{copy.catalogArtistHelp}</p>
                  <label className={`mt-4 block text-xs font-semibold uppercase tracking-[0.15em] ${mutedSm}`}>{copy.motivationArtist}</label>
                  <textarea
                    rows={4}
                    value={motivation.artist}
                    onChange={(event) => setMotivation((current) => ({ ...current, artist: event.target.value }))}
                    className={isDark
                      ? "mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none transition focus:border-white/30"
                      : "mt-2 w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-950 outline-none transition focus:border-stone-400"}
                  />
                  <p className={`mt-2 text-xs ${artistWordCount >= 10 ? mutedSm : "text-rose-500"}`}>
                    {artistWordCount} / 10 · {copy.minWords}
                  </p>
                  <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
                    <button
                      type="button"
                      disabled={submittingRole === "artist" || artistWordCount < 10}
                      onClick={() => void handleRoleRequestSubmit("artist")}
                      className={isDark
                        ? "rounded-xl bg-white px-4 py-2 text-sm font-semibold text-black transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-50"
                        : "rounded-xl bg-stone-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-50"}
                    >
                      {copy.becomeArtist}
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <label className={`mt-4 block text-xs font-semibold uppercase tracking-[0.15em] ${mutedSm}`}>{copy.motivationOrganizer}</label>
                  <textarea
                    rows={4}
                    value={motivation.event_organizer}
                    onChange={(event) => setMotivation((current) => ({ ...current, event_organizer: event.target.value }))}
                    className={isDark
                      ? "mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none transition focus:border-white/30"
                      : "mt-2 w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-950 outline-none transition focus:border-stone-400"}
                  />
                  <p className={`mt-2 text-xs ${organizerWordCount >= 10 ? mutedSm : "text-rose-500"}`}>
                    {organizerWordCount} / 10 · {copy.minWords}
                  </p>
                  <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
                    <button
                      type="button"
                      disabled={submittingRole === "event_organizer" || organizerWordCount < 10}
                      onClick={() => void handleRoleRequestSubmit("event_organizer")}
                      className={isDark
                        ? "rounded-xl bg-white px-4 py-2 text-sm font-semibold text-black transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-50"
                        : "rounded-xl bg-stone-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-50"}
                    >
                      {copy.becomeOrganizer}
                    </button>
                  </div>
                </>
              )}
            </div>

            {roleRequestsLoading ? (
              <p className={`mt-4 text-sm ${muted}`}>{copy.loadingRequests}</p>
            ) : null}

            {roleRequestsError ? (
              <p className="mt-4 text-sm text-rose-500">{roleRequestsError}</p>
            ) : null}

            {roleRequests.length > 0 ? (
              <div className="mt-6 space-y-3">
                {roleRequests.map((request) => (
                  <div
                    key={request.id}
                    className={isDark
                      ? "rounded-2xl border border-white/10 bg-black/35 p-4"
                      : "rounded-2xl border border-stone-200 bg-stone-50 p-4"}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold">
                          {request.target_role === "artist" ? copy.becomeArtist : copy.becomeOrganizer}
                        </p>
                        <p className={`mt-1 text-xs ${mutedSm}`}>{formatRequestDate(request.requested_at)}</p>
                      </div>
                      <span className={isDark
                        ? "rounded-full border border-white/15 bg-white/8 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-300"
                        : "rounded-full border border-stone-300 bg-white px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-stone-600"}
                      >
                        {getStatusLabel(request.status)}
                      </span>
                    </div>

                    {request.motivation ? (
                      <p className={`mt-3 text-sm leading-6 ${muted}`}>{request.motivation}</p>
                    ) : null}

                    {request.requested_catalog_artist ? (
                      <div className={`mt-3 rounded-xl px-3 py-2 text-sm ${isDark ? "bg-white/5 text-zinc-300" : "bg-white text-stone-700"}`}>
                        <span className="font-semibold">{copy.requestedCatalogArtist}: </span>
                        {request.requested_catalog_artist.name} (@{request.requested_catalog_artist.username})
                      </div>
                    ) : null}

                    {request.admin_note ? (
                      <div className={`mt-3 rounded-xl px-3 py-2 text-sm ${isDark ? "bg-white/5 text-zinc-300" : "bg-white text-stone-700"}`}>
                        <span className="font-semibold">{copy.reviewNote}: </span>
                        {request.admin_note}
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            ) : null}
          </section>
        ) : null}

        <section className={`${card} p-5 sm:p-6 md:p-8`}>
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <p className={subLabel}>{beatstoreBridge.label}</p>
              <h2 className="mt-2 text-xl font-black tracking-tight">{beatstoreBridge.title}</h2>
              <p className={`mt-3 text-sm leading-7 ${muted}`}>{beatstoreBridge.body}</p>
            </div>
            <Link href="/beatstore" className={isDark ? "inline-flex rounded-full border border-white/15 px-5 py-3 text-sm font-semibold text-white hover:bg-white/5" : "inline-flex rounded-full border border-stone-300 px-5 py-3 text-sm font-semibold text-stone-900 hover:bg-white"}>
              {beatstoreBridge.cta}
            </Link>
          </div>
        </section>

        {quickActions.length > 0 ? (
          <section className={`${card} p-5 sm:p-6 md:p-8`}>
            <p className={subLabel}>{copy.quickPublish}</p>
            <h2 className="mt-2 text-xl font-black tracking-tight">{copy.quickTitle}</h2>
            <div className={`mt-6 grid gap-3 ${quickActions.length === 1 ? "" : quickActions.length === 2 ? "sm:grid-cols-2" : "sm:grid-cols-3"}`}>
              {quickActions.map((action) => (
                <Link
                  key={action.href}
                  href={action.href}
                  className={isDark
                    ? "group flex flex-col gap-3 rounded-2xl border border-white/10 bg-black/35 p-5 transition hover:border-white/25 hover:bg-white/5"
                    : "group flex flex-col gap-3 rounded-2xl border border-stone-200 bg-stone-50 p-5 transition hover:border-stone-400 hover:bg-white"}
                >
                  <div className={`flex h-10 w-10 items-center justify-center rounded-xl border transition ${isDark ? "border-white/15 bg-white/8 text-zinc-300 group-hover:border-white/30 group-hover:text-white" : "border-stone-300 bg-white text-stone-600 group-hover:border-stone-500 group-hover:text-stone-950"}`}>
                    {action.icon}
                  </div>
                  <div>
                    <p className="text-sm font-bold leading-snug">{action.label}</p>
                    <p className={`mt-0.5 text-xs ${mutedSm}`}>{action.sub}</p>
                  </div>
                  <div className={`mt-auto flex items-center gap-1 text-xs font-semibold transition ${isDark ? "text-zinc-500 group-hover:text-zinc-300" : "text-stone-400 group-hover:text-stone-700"}`}>
                    {copy.start}
                    <ArrowRightIcon />
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        <div className="grid gap-6 xl:grid-cols-2">
          <section className={card}>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className={subLabel}>Library</p>
                <h3 className="mt-2 text-xl font-black tracking-tight">{activeMode.purchases}</h3>
              </div>
              <Link href={primaryLink} className={`flex items-center gap-1 text-sm transition ${isDark ? "text-zinc-400 hover:text-white" : "text-stone-500 hover:text-stone-950"}`}>
                {activeMode.openStore}
                <ArrowRightIcon />
              </Link>
            </div>
            <div className="mt-6 space-y-2.5">
              {primaryItems.map((track, index) => (
                <Link key={track.id} href={`/tracks/${track.slug}`} className={`flex items-center gap-3.5 rounded-2xl transition ${innerCard} hover:border-white/25`}>
                  <ImageWithFallback src={track.cover_url.small} alt={track.title} width={48} height={48} className="h-12 w-12 shrink-0 rounded-xl object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{track.title}</p>
                    <p className={`truncate text-xs ${mutedSm}`}>{track.user.username}</p>
                  </div>
                  <span className={`text-xs ${muted}`}>
                    {dashboardProfile === "artist" ? index % 2 === 0 ? "Draft" : "Ready" : index % 2 === 0 ? copy.downloaded : copy.available}
                  </span>
                </Link>
              ))}
            </div>
          </section>

          <section className={card}>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className={subLabel}>Events</p>
                <h3 className="mt-2 text-xl font-black tracking-tight">{activeMode.tickets}</h3>
              </div>
              <Link href={secondaryLink} className={`flex items-center gap-1 text-sm transition ${isDark ? "text-zinc-400 hover:text-white" : "text-stone-500 hover:text-stone-950"}`}>
                {activeMode.reviewEvents}
                <ArrowRightIcon />
              </Link>
            </div>
            <div className="mt-6 space-y-2.5">
              {secondaryItems.map((event, index) => (
                <Link key={event.id} href={`/events/${event.slug}`} className={`flex items-center gap-3.5 rounded-2xl transition ${innerCard} hover:border-white/25`}>
                  <ImageWithFallback src={event.cover_url.small} alt={event.title} width={48} height={48} className="h-12 w-12 shrink-0 rounded-xl object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{event.title}</p>
                    <p className={`truncate text-xs ${mutedSm}`}>
                      {dashboardProfile === "organizer" ? `Capacity ${120 + index * 30}` : event.online ? copy.live : "Paid"}
                    </p>
                  </div>
                  <span className={isDark
                    ? "rounded-full border border-white/15 bg-white/8 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-zinc-300"
                    : "rounded-full border border-stone-300 bg-stone-100 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-stone-600"}
                  >
                    {dashboardProfile === "artist" ? "Release" : event.online ? copy.live : copy.ticket}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        </div>

        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)]">
          <section className={card}>
            {dashboardProfile === "user" ? (
              <>
                <p className={subLabel}>{copy.savedPlaylists}</p>
                <h3 className="mt-2 text-xl font-black tracking-tight">{activeMode.playlists}</h3>
                <div className="mt-6 space-y-2.5">
                  {playlistItems.length > 0 ? playlistItems.map((playlist) => (
                    <Link key={playlist.id} href={`/playlists/${playlist.slug}`} className={`flex items-center gap-3 ${innerCard} hover:border-white/25`}>
                      <ImageWithFallback src={playlist.cover_url.small} alt={playlist.title} width={40} height={40} className="h-10 w-10 shrink-0 rounded-xl object-cover" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">{playlist.title}</p>
                        <p className={`truncate text-xs ${mutedSm}`}>{playlist.user.username}</p>
                      </div>
                      <span className={`text-xs ${muted}`}>{playlist.saves_count}</span>
                    </Link>
                  )) : (
                    <div className={`flex items-start gap-3 ${innerCard}`}>
                      <span className={isDark ? "mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-white/60" : "mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-stone-400"} />
                      <p className={`text-sm leading-6 ${muted}`}>{copy.emptySavedPlaylists}</p>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center gap-2">
                  <BellIcon />
                  <p className={subLabel}>{copy.notifications}</p>
                </div>
                <h3 className="mt-2 text-xl font-black tracking-tight">{copy.attentionTitle}</h3>
                <div className="mt-6 space-y-2.5">
                  {notifications.length > 0 ? notifications.map((notification) => (
                    <div key={notification.id} className={`flex items-start gap-3 ${innerCard}`}>
                      <span className={isDark ? "mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-white/60" : "mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-stone-400"} />
                      <p className={`text-sm leading-6 ${muted}`}>{notification.message || notification.title}</p>
                    </div>
                  )) : (
                    <div className={`flex items-start gap-3 ${innerCard}`}>
                      <span className={isDark ? "mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-white/60" : "mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-stone-400"} />
                      <p className={`text-sm leading-6 ${muted}`}>{copy.notificationsEmpty}</p>
                    </div>
                  )}
                </div>
              </>
            )}
          </section>

          <section className={card}>
            <p className={subLabel}>{copy.following}</p>
            <h3 className="mt-2 text-xl font-black tracking-tight">{activeMode.followingTitle}</h3>
            <div className="mt-6 space-y-2.5">
              {artistItems.map((artist) => (
                <Link key={artist.id} href={`/artists/${artist.username}`} className={`flex items-center gap-3 rounded-2xl transition ${innerCard} hover:border-white/25`}>
                  <ImageWithFallback src={artist.avatar_url.small} alt={artist.username} width={40} height={40} className="h-10 w-10 shrink-0 rounded-full object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{artist.username}</p>
                    <p className={`truncate text-xs ${mutedSm}`}>
                      {dashboardProfile === "organizer" ? "Host candidate" : `${artist.followers_count.toLocaleString("en-US")} ${copy.followers}`}
                    </p>
                  </div>
                  <ArrowRightIcon />
                </Link>
              ))}
            </div>
          </section>
        </div>
      </div>
    </DashboardShell>
  );
}
