"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import type { ReactNode } from "react";
import { usePreferences } from "@/components/ui/preferences-provider";

/** Height of the bar, shared with the page padding and the mini player through --rg-tabbar-h. */
const TAB_BAR_HEIGHT = "4rem";

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

const TABS = [
  {
    href: "/",
    fr: "Accueil",
    en: "Home",
    icon: (
      <Icon>
        <path d="M3 11.5 12 4l9 7.5" />
        <path d="M5.5 10v9.5h13V10" />
      </Icon>
    ),
  },
  {
    href: "/tracks",
    fr: "Titres",
    en: "Tracks",
    icon: (
      <Icon>
        <path d="M9 18V6l10-2v12" />
        <circle cx="6.5" cy="18" r="2.5" />
        <circle cx="16.5" cy="16" r="2.5" />
      </Icon>
    ),
  },
  {
    href: "/artists",
    fr: "Artistes",
    en: "Artists",
    icon: (
      <Icon>
        <circle cx="9" cy="8.5" r="3.5" />
        <path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5" />
        <path d="M16 5.2a3.5 3.5 0 0 1 0 6.6" />
        <path d="M18 14.8c2 .7 3.2 2.4 3.5 5.2" />
      </Icon>
    ),
  },
  {
    href: "/playlists",
    fr: "Playlists",
    en: "Playlists",
    icon: (
      <Icon>
        <path d="M4 6h13M4 11h13M4 16h7" />
        <path d="M16 14l5 3-5 3z" fill="currentColor" />
      </Icon>
    ),
  },
];

/**
 * Main navigation on phones: four tabs under the thumb. Search stays in the header.
 * Hidden from 768px up (the header carries the links) and on embedded players.
 */
export function MobileTabBar() {
  const pathname = usePathname();
  const { locale, theme } = usePreferences();
  const isDark = theme === "dark";
  const hidden = pathname.startsWith("/embed") || pathname.startsWith("/smart-link");

  // The page keeps room for the bar; routes without it release that room.
  useEffect(() => {
    document.documentElement.style.setProperty("--rg-tabbar-h", hidden ? "0rem" : TAB_BAR_HEIGHT);
  }, [hidden]);

  if (hidden) return null;

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`));

  return (
    <nav
      aria-label={locale === "fr" ? "Navigation principale" : "Main navigation"}
      className={`[view-transition-name:rg-tabs] fixed inset-x-0 bottom-0 z-50 border-t pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden ${
        isDark ? "border-white/10 bg-[#1a1a1a]/95" : "border-stone-200 bg-white/95"
      }`}
    >
      <ul className="mx-auto flex h-16 max-w-xl">
        {TABS.map((tab) => {
          const active = isActive(tab.href);
          const tone = active
            ? isDark ? "text-brand-500" : "text-stone-950"
            : isDark ? "text-zinc-400" : "text-stone-500";
          return (
            <li key={tab.href} className="flex-1">
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={`relative flex h-full min-h-11 flex-col items-center justify-center gap-0.5 text-[11px] ${active ? "font-semibold" : "font-medium"} ${tone}`}
              >
                {active ? <span aria-hidden="true" className="absolute top-0 h-0.5 w-8 rounded-full bg-brand-500" /> : null}
                {tab.icon}
                {locale === "fr" ? tab.fr : tab.en}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
