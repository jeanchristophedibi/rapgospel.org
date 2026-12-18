"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/components/auth/auth-provider";
import { NavbarSection } from "@/components/sections/navbar-section";
import { AppleSidebarNav } from "@/components/ui/apple-switch";
import { usePreferences } from "@/components/ui/preferences-provider";
import { clearBackendAuthToken } from "@/lib/auth-token";
import { canManageArtistPanel, type SessionUser } from "@/lib/auth-constants";

type DashboardProfile = "user" | "artist" | "organizer";

function LogoutIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <path d="m16 17 5-5-5-5" />
      <path d="M21 12H9" />
    </svg>
  );
}

function DashboardIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <path d="M3 13h8V3H3z" />
      <path d="M13 21h8v-6h-8z" />
      <path d="M13 11h8V3h-8z" />
      <path d="M3 21h8v-4H3z" />
    </svg>
  );
}

function TracksIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <path d="M9 18V5l12-2v13" />
      <circle cx="6" cy="18" r="3" />
      <circle cx="18" cy="16" r="3" />
    </svg>
  );
}

function EventsIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </svg>
  );
}

function StoreIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
      <path d="M3 6h18" />
      <path d="M16 10a4 4 0 0 1-8 0" />
    </svg>
  );
}

function SalesIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <path d="M3 3v18h18" />
      <path d="m7 15 3-3 3 2 4-5" />
      <path d="M17 9h3v3" />
    </svg>
  );
}

function SettingsIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06A1.65 1.65 0 0 0 15 19.4a1.65 1.65 0 0 0-1 .6 1.65 1.65 0 0 0-.33 1V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1-.6 1.65 1.65 0 0 0-1 .33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-.6-1 1.65 1.65 0 0 0-1-.33H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0 .33-1l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-.6 1.65 1.65 0 0 0 .33-1V3a2 2 0 1 1 4 0v.09A1.65 1.65 0 0 0 15 4.6a1.65 1.65 0 0 0 1 .33 1.65 1.65 0 0 0 1-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9c.26.3.46.65.6 1 .1.32.1.66 0 1-.14.35-.34.7-.6 1Z" />
    </svg>
  );
}

function PurchasesIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <path d="M4 7h16" />
      <path d="M6 3h12l2 4H4l2-4Z" />
      <path d="M6 11h12v8a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-8Z" />
    </svg>
  );
}

function CartIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
      <path d="M3 6h18" />
      <path d="M16 10a4 4 0 0 1-8 0" />
    </svg>
  );
}

function FollowingIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

function FollowersIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <path d="M12 21v-6" />
      <path d="m9 18 3 3 3-3" />
      <path d="M17 3h1a3 3 0 0 1 3 3v11" />
      <path d="M7 3H6a3 3 0 0 0-3 3v11" />
    </svg>
  );
}

function ProjectsIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <path d="M8 12h8" />
      <path d="M12 8v8" />
      <rect x="3" y="4" width="18" height="16" rx="4" />
    </svg>
  );
}

export function DashboardShell({
  user,
  children,
}: {
  user: SessionUser;
  children: ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { setUser } = useAuth();
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";
  const [isSigningOut, setIsSigningOut] = useState(false);
  const hasArtistPanelAccess = canManageArtistPanel(user);
  const dashboardProfile: DashboardProfile = hasArtistPanelAccess
    ? user.role === "event_organizer" || user.role === "admin"
      ? "organizer"
      : "artist"
    : "user";

  const initials = user.name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const copy = locale === "fr"
    ? {
        dashboard: "Dashboard",
        store: "Boutique",
        tracks: "Titres",
        events: "Evenements",
        purchases: "Achats",
        cart: "Panier",
        following: "Abonnements",
        followers: "Abonnes",
        projects: "Smart links",
        sales: "Ventes",
        settings: "Parametres",
        signOut: "Se deconnecter",
        signingOut: "Deconnexion...",
        workspace: "Espace createur",
        openBeatstore: "Ouvrir le beatstore",
        beatstoreTitle: "Le beatstore reste dans l'app dediee.",
        beatstoreBody: "Le dashboard web se concentre sur l'ecoute, les tracks, les events et le suivi de l'activite.",
      }
    : {
        dashboard: "Dashboard",
        store: "Store",
        tracks: "Tracks",
        events: "Events",
        purchases: "Purchases",
        cart: "Cart",
        following: "Following",
        followers: "Followers",
        projects: "Smart links",
        sales: "Sales",
        settings: "Settings",
        signOut: "Sign out",
        signingOut: "Signing out...",
        workspace: "Creator workspace",
        openBeatstore: "Open beatstore",
        beatstoreTitle: "The beatstore stays in the dedicated app.",
        beatstoreBody: "The web dashboard stays focused on listening, tracks, events, and account activity.",
      };

  const shellCard = isDark
    ? "rounded-[1.75rem] border border-white/10 bg-zinc-950/85"
    : "rounded-[1.75rem] border border-stone-200 bg-white";
  const sidebarCard = `${shellCard} p-6`;
  const subLabel = isDark
    ? "text-xs uppercase tracking-[0.18em] text-zinc-500"
    : "text-xs uppercase tracking-[0.18em] text-stone-400";
  const mutedSm = isDark ? "text-zinc-500" : "text-stone-400";
  const beatstoreCard = isDark
    ? "rounded-[1.5rem] border border-amber-400/20 bg-amber-400/10 p-4"
    : "rounded-[1.5rem] border border-amber-300 bg-amber-50 p-4";
  const mobileNavItem = isDark
    ? "rounded-full border border-white/10 bg-white/5 text-zinc-300"
    : "rounded-full border border-stone-300 bg-white text-stone-700";
  const mobileNavItemActive = isDark
    ? "border-white/20 bg-white text-black"
    : "border-stone-400 bg-stone-950 text-white";
  const storeHref = hasArtistPanelAccess ? "/dashboard/shop/store" : "/store";

  const navItems = [
    { label: copy.dashboard, href: "/dashboard", icon: <DashboardIcon /> },
    ...(dashboardProfile === "user"
      ? [
          { label: copy.following, href: "/dashboard/following", icon: <FollowingIcon /> },
        ]
      : [
          { label: copy.store, href: storeHref, icon: <StoreIcon /> },
          ...(dashboardProfile === "artist" ? [{ label: copy.projects, href: "/dashboard/projects", icon: <ProjectsIcon /> }] : []),
          { label: copy.tracks, href: "/dashboard/tracks", icon: <TracksIcon /> },
          { label: copy.events, href: "/dashboard/events", icon: <EventsIcon /> },
          { label: copy.following, href: "/dashboard/following", icon: <FollowingIcon /> },
          ...(dashboardProfile === "artist" ? [{ label: copy.followers, href: "/dashboard/followers", icon: <FollowersIcon /> }] : []),
          { label: copy.sales, href: "/dashboard/sales", icon: <SalesIcon /> },
        ]),
    { label: copy.purchases, href: "/dashboard/purchases", icon: <PurchasesIcon /> },
    { label: copy.cart, href: "/dashboard/cart", icon: <CartIcon /> },
    { label: copy.settings, href: "/dashboard/settings", icon: <SettingsIcon /> },
  ];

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

  const sidebar = (
    <>
      <div className="flex flex-col items-center gap-3 text-center">
        <div className={isDark
          ? "flex h-16 w-16 items-center justify-center rounded-full border border-white/20 bg-white/8 text-xl font-black"
          : "flex h-16 w-16 items-center justify-center rounded-full border border-stone-300 bg-stone-100 text-xl font-black text-stone-950"}
        >
          {initials}
        </div>
        <div>
          <p className="text-base font-bold">{user.name}</p>
          <p className={`text-xs ${mutedSm}`}>{user.email}</p>
        </div>
        <span className={isDark
          ? "rounded-full border border-white/15 bg-white/8 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-300"
          : "rounded-full border border-stone-300 bg-stone-100 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-stone-600"}
        >
          {user.role}
        </span>
      </div>

      <AppleSidebarNav items={navItems} pathname={pathname} isDark={isDark} />

      <div className={beatstoreCard}>
        <p className={subLabel}>Beatstore</p>
        <p className="mt-2 text-sm font-semibold">{copy.beatstoreTitle}</p>
        <p className={`mt-2 text-sm leading-6 ${isDark ? "text-amber-100/80" : "text-amber-900/80"}`}>{copy.beatstoreBody}</p>
        <Link href="/beatstore" className={isDark ? "mt-3 inline-flex rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-white hover:bg-white/5" : "mt-3 inline-flex rounded-full border border-stone-300 px-4 py-2 text-xs font-semibold text-stone-900 hover:bg-white"}>
          {copy.openBeatstore}
        </Link>
      </div>

      <div className={isDark ? "mt-5 border-t border-white/10 pt-5" : "mt-5 border-t border-stone-200 pt-5"}>
        <button
          type="button"
          onClick={handleSignOut}
          disabled={isSigningOut}
          className={isDark
            ? "flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm font-semibold text-zinc-200 transition hover:border-white/30 hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
            : "flex w-full items-center justify-center gap-2 rounded-xl border border-stone-300 bg-stone-100 px-4 py-3 text-sm font-semibold text-stone-700 transition hover:border-stone-400 hover:bg-stone-200 disabled:cursor-not-allowed disabled:opacity-50"}
        >
          <LogoutIcon />
          {isSigningOut ? copy.signingOut : copy.signOut}
        </button>
      </div>
    </>
  );

  return (
    <main className={isDark ? "min-h-screen bg-black pb-24 text-white" : "min-h-screen bg-stone-100 pb-24 text-stone-950"}>
      <NavbarSection />

      <section className="px-4 py-6 sm:px-8 sm:py-10">
        <div className="mx-auto max-w-7xl">
          <div className="space-y-4 lg:hidden">
            <div className={`${shellCard} p-4`}>
              <div className="flex items-center gap-3">
                <div className={isDark
                  ? "flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-white/8 text-sm font-black"
                  : "flex h-12 w-12 items-center justify-center rounded-2xl border border-stone-300 bg-stone-100 text-sm font-black text-stone-950"}
                >
                  {initials}
                </div>
                <div className="min-w-0 flex-1">
                  <p className={subLabel}>{copy.workspace}</p>
                  <p className="truncate text-base font-bold">{user.name}</p>
                  <p className={`truncate text-xs ${mutedSm}`}>{user.email}</p>
                </div>
                <span className={isDark
                  ? "rounded-full border border-white/15 bg-white/8 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-300"
                  : "rounded-full border border-stone-300 bg-stone-100 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-stone-600"}
                >
                  {user.role}
                </span>
              </div>
            </div>

            <div className={`${shellCard} p-3`}>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {navItems.map((item) => {
                  const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`inline-flex shrink-0 items-center gap-2 px-3 py-2 text-xs font-semibold ${active ? mobileNavItemActive : mobileNavItem}`}
                    >
                      {item.icon}
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-4 lg:mt-0 lg:grid lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-6">
            <div className="hidden lg:block">
              <aside className={`${sidebarCard} sticky top-24 flex flex-col`}>
                {sidebar}
              </aside>
            </div>

            <div className="space-y-6 lg:min-w-0">
              {children}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
