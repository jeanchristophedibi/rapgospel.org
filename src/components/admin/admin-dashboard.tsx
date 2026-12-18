"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth/auth-provider";
import { NavbarSection } from "@/components/sections/navbar-section";
import { usePreferences } from "@/components/ui/preferences-provider";
import { clearBackendAuthToken } from "@/lib/auth-token";
import { type SessionUser } from "@/lib/auth-constants";
import {
  fetchDashboardSummary,
  fetchDashboardSavedTracks,
  fetchDashboardSavedEvents,
  fetchDashboardFollowingArtists,
  type DashboardSummary,
} from "@/lib/api/social-dashboard";
import { type TrackListItem } from "@/lib/api/tracks";
import { type EventListItem } from "@/lib/api/events";
import { type ArtistListItem } from "@/lib/api/artists";
import { DashboardSidebar } from "./dashboard-sidebar";
import { DashboardOverview } from "./dashboard-overview";
import { DashboardLibrary } from "./dashboard-library";
import { DashboardActivity } from "./dashboard-activity";

// ─── Icons (quick-action only) ────────────────────────────────────────────────

function MusicIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
      <path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" />
    </svg>
  );
}

function EditIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  );
}

function CalendarAddIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
      <rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" />
      <path d="M12 14v4M10 16h4" />
    </svg>
  );
}

// ─── Static data ──────────────────────────────────────────────────────────────

const NOTIFICATIONS = [
  { id: 1, text: "2 orders are still processing." },
  { id: 2, text: "1 event pass is waiting for confirmation." },
  { id: 3, text: "3 new releases match artists you follow." },
];

// ─── Types ────────────────────────────────────────────────────────────────────

type DashboardProfile = "user" | "artist" | "organizer";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatCount(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}

function buildStats(summary: DashboardSummary, profile: DashboardProfile, locale: string) {
  const fr = locale === "fr";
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
      { label: fr ? "Écoutes" : "Listens", value: formatCount(summary.listens_count), sub: fr ? "total" : "all time" },
      { label: fr ? "Abonnés" : "Followers", value: formatCount(summary.followers_count), sub: fr ? "abonnés" : "followers" },
      { label: fr ? "Abonnements" : "Following", value: String(summary.following_count), sub: fr ? "artistes" : "artists" },
      { label: fr ? "Tracks sauvegardés" : "Saved tracks", value: String(summary.saved_tracks_count), sub: fr ? "sauvegardés" : "saved" },
    ];
  }
  return [
    { label: fr ? "Commandes" : "Orders", value: String(summary.orders_count), sub: fr ? "total" : "all time" },
    { label: fr ? "Billets" : "Tickets", value: String(summary.tickets_count), sub: fr ? "vendus" : "sold" },
    { label: fr ? "Écoutes" : "Listens", value: formatCount(summary.listens_count), sub: fr ? "total" : "all time" },
    { label: fr ? "Abonnés" : "Followers", value: formatCount(summary.followers_count), sub: fr ? "abonnés" : "followers" },
  ];
}

// ─── Component ────────────────────────────────────────────────────────────────

export function AdminDashboard({ user }: { user: SessionUser }) {
  const router = useRouter();
  const { setUser } = useAuth();
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [savedTracks, setSavedTracks] = useState<TrackListItem[]>([]);
  const [savedEvents, setSavedEvents] = useState<EventListItem[]>([]);
  const [followingArtists, setFollowingArtists] = useState<ArtistListItem[]>([]);

  useEffect(() => {
    fetchDashboardSummary().then(setSummary).catch(() => undefined);
    fetchDashboardSavedTracks().then(setSavedTracks).catch(() => undefined);
    fetchDashboardSavedEvents().then(setSavedEvents).catch(() => undefined);
    fetchDashboardFollowingArtists().then(setFollowingArtists).catch(() => undefined);
  }, []);

  const dashboardProfile: DashboardProfile =
    user.role === "event_organizer" || user.role === "admin"
      ? "organizer"
      : user.role === "artist"
        ? "artist"
        : "user";

  const initials = user.name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  // ── Copy ────────────────────────────────────────────────────────────────────

  const copy = locale === "fr"
    ? {
        dashboard: "Tableau de bord",
        overview: "Vue d'ensemble",
        notifications: "Notifications",
        following: "Abonnements",
        downloaded: "Telecharge",
        available: "Disponible",
        live: "Live",
        ticket: "Billet",
        attentionTitle: "Ce qui demande votre attention",
        followers: "abonnes",
        signOut: "Se deconnecter",
        signingOut: "Deconnexion...",
        modes: {
          user: {
            overviewTitle: "Commandes, billets et activite",
            overviewSub: "Retrouvez vos achats, acces evenements, musiques sauvegardees et raccourcis.",
            purchases: "Achats recents",
            openStore: "Ouvrir la boutique",
            tickets: "Mes billets",
            reviewEvents: "Voir les evenements",
            followingTitle: "Artistes que vous suivez",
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
            openStore: "Upload a track",
            tickets: "Mes prochaines sorties",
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
            openStore: "Create an event",
            tickets: "Tickets et live access",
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
        dashboard: "Dashboard",
        overview: "Overview",
        notifications: "Notifications",
        following: "Following",
        downloaded: "Downloaded",
        available: "Available",
        live: "Live",
        ticket: "Ticket",
        attentionTitle: "What needs attention",
        followers: "followers",
        signOut: "Sign out",
        signingOut: "Signing out...",
        modes: {
          user: {
            overviewTitle: "Orders, tickets & listening",
            overviewSub: "Your purchases, event access, saved music, and quick links into the platform.",
            purchases: "Recent purchases",
            openStore: "Open store",
            tickets: "My tickets & live access",
            reviewEvents: "Review events",
            followingTitle: "Artists you follow",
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
            openStore: "Upload a track",
            tickets: "Upcoming releases",
            reviewEvents: "Open tracks",
            followingTitle: "Audience & collaborators",
            stats: [
              { label: "Drafts", value: "35", sub: "2 ready" },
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

  const activeMode = copy.modes[dashboardProfile];
  const mutedSm = isDark ? "text-zinc-500" : "text-stone-400";
  const stats = summary ? buildStats(summary, dashboardProfile, locale) : activeMode.stats;

  // ── Derived values ──────────────────────────────────────────────────────────

  const storeHref = user.role === "artist" || user.role === "admin" ? "/dashboard/shop/store" : "/store";
  const navItems = [
    { label: "Store", href: storeHref, icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" /><line x1="3" y1="6" x2="21" y2="6" /><path d="M16 10a4 4 0 0 1-8 0" /></svg> },
    { label: "Tracks", href: "/dashboard/tracks", icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4"><path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" /></svg> },
    { label: "Events", href: "/dashboard/events", icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4"><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></svg> },
    { label: "Sales", href: "/dashboard/sales", icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" /><line x1="3" y1="6" x2="21" y2="6" /><path d="M16 10a4 4 0 0 1-8 0" /></svg> },
    { label: "Settings", href: "/dashboard/settings", icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" /></svg> },
  ];

  const primaryLink = dashboardProfile === "artist" ? "/tracks/new" : dashboardProfile === "organizer" ? "/events/new" : "/store";
  const secondaryLink = dashboardProfile === "artist" ? "/tracks" : "/events";

  const allActions = [
    {
      href: "/tracks/new",
      label: locale === "fr" ? "Publier un son" : "Publish a track",
      sub: "MP3, WAV, FLAC",
      allowedRoles: ["artist", "admin"] as string[],
      allowedProfiles: ["artist"] as DashboardProfile[],
      Icon: MusicIcon,
    },
    {
      href: "/articles/new",
      label: locale === "fr" ? "Écrire un article" : "Write an article",
      sub: locale === "fr" ? "Blog éditorial" : "Editorial blog",
      allowedRoles: ["editor", "admin"] as string[],
      allowedProfiles: ["user", "artist", "organizer"] as DashboardProfile[],
      Icon: EditIcon,
    },
    {
      href: "/events/new",
      label: locale === "fr" ? "Créer un événement" : "Create an event",
      sub: locale === "fr" ? "Concert, live, conférence" : "Concert, live, conference",
      allowedRoles: ["artist", "event_organizer", "admin"] as string[],
      allowedProfiles: ["organizer", "artist"] as DashboardProfile[],
      Icon: CalendarAddIcon,
    },
  ];

  const actions = allActions.filter(
    (a) => a.allowedRoles.includes(user.role) && a.allowedProfiles.includes(dashboardProfile)
  );

  // ── Sign out ─────────────────────────────────────────────────────────────────

  const handleSignOut = async () => {
    try {
      setIsSigningOut(true);
      await fetch("/api/auth/sign-out", { method: "POST" });
      clearBackendAuthToken();
      setUser(null);
      router.push("/users/sign_in");
      router.refresh();
    } finally {
      setIsSigningOut(false);
    }
  };

  // ── Render ───────────────────────────────────────────────────────────────────

  return (
    <main className={isDark ? "min-h-screen bg-black pb-24 text-white" : "min-h-screen bg-stone-100 pb-24 text-stone-950"}>
      <NavbarSection />

      <section className="px-4 py-10 sm:px-8">
        <div className="mx-auto max-w-7xl lg:grid lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-6">

          <DashboardSidebar
            user={user}
            isDark={isDark}
            initials={initials}
            navItems={navItems}
            isSigningOut={isSigningOut}
            onSignOut={handleSignOut}
            labels={{ signOut: copy.signOut, signingOut: copy.signingOut }}
            mutedSm={mutedSm}
          />

          <div className="space-y-6 lg:min-w-0">
            <DashboardOverview
              isDark={isDark}
              locale={locale}
              overviewLabel={copy.overview}
              overviewTitle={activeMode.overviewTitle}
              overviewSub={activeMode.overviewSub}
              stats={stats}
              actions={actions}
            />

            <DashboardLibrary
              isDark={isDark}
              locale={locale}
              dashboardProfile={dashboardProfile}
              primaryItems={savedTracks}
              secondaryItems={savedEvents}
              primaryLink={primaryLink}
              secondaryLink={secondaryLink}
              activeMode={activeMode}
              labels={{
                downloaded: copy.downloaded,
                available: copy.available,
                live: copy.live,
                ticket: copy.ticket,
              }}
            />

            <DashboardActivity
              isDark={isDark}
              dashboardProfile={dashboardProfile}
              followingTitle={activeMode.followingTitle}
              notifications={NOTIFICATIONS}
              artists={followingArtists}
              labels={{
                notifications: copy.notifications,
                attentionTitle: copy.attentionTitle,
                following: copy.following,
                followers: copy.followers,
              }}
            />
          </div>
        </div>
      </section>
    </main>
  );
}
