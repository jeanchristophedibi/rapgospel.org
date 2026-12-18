"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NavbarSection } from "@/components/sections/navbar-section";
import { FooterSection } from "@/components/sections/footer-section";
import { usePreferences } from "@/components/ui/preferences-provider";

type ManagementTab = {
  key: string;
  labelFr: string;
  labelEn: string;
  icon: React.ReactNode;
};

const TABS: ManagementTab[] = [
  {
    key: "edit",
    labelFr: "Infos",
    labelEn: "Info",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
      </svg>
    ),
  },
  {
    key: "schedule",
    labelFr: "Programme",
    labelEn: "Schedule",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
        <rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" />
        <path d="M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01" />
      </svg>
    ),
  },
  {
    key: "team",
    labelFr: "Équipe",
    labelEn: "Team",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
  },
  {
    key: "tickets",
    labelFr: "Billets",
    labelEn: "Tickets",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
        <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2z" />
        <path d="M13 5v14" strokeDasharray="2 2" />
      </svg>
    ),
  },
  {
    key: "streaming",
    labelFr: "Live",
    labelEn: "Streaming",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
        <path d="M5 12.55a11 11 0 0 1 14.08 0" />
        <path d="M1.42 9a16 16 0 0 1 21.16 0" />
        <path d="M8.53 16.11a6 6 0 0 1 6.95 0" />
        <circle cx="12" cy="20" r="1" fill="currentColor" />
      </svg>
    ),
  },
  {
    key: "attendees",
    labelFr: "Participants",
    labelEn: "Attendees",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
  },
  {
    key: "recordings",
    labelFr: "Enregistrements",
    labelEn: "Recordings",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
        <circle cx="12" cy="12" r="10" /><polygon points="10 8 16 12 10 16 10 8" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    key: "settings",
    labelFr: "Paramètres",
    labelEn: "Settings",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
      </svg>
    ),
  },
];

interface EventManagementShellProps {
  slug: string;
  children: React.ReactNode;
}

export function EventManagementShell({ slug, children }: EventManagementShellProps) {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";
  const pathname = usePathname();

  const currentTab = pathname.split("/").pop() ?? "edit";

  const card = isDark
    ? "rounded-[1.75rem] border border-white/10 bg-zinc-950/85"
    : "rounded-[1.75rem] border border-stone-200 bg-white";

  const mutedSm = isDark ? "text-zinc-500" : "text-stone-400";

  return (
    <main className={isDark ? "min-h-screen bg-black pb-24 text-white" : "min-h-screen bg-stone-100 pb-24 text-stone-950"}>
      <NavbarSection />

      <section className="px-4 py-10 sm:px-8">
        <div className="mx-auto max-w-6xl space-y-5">

          {/* Back to event */}
          <Link
            href={`/events/${slug}`}
            className={`inline-flex items-center gap-1.5 text-sm transition ${isDark ? "text-zinc-400 hover:text-white" : "text-stone-500 hover:text-stone-950"}`}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-3.5 w-3.5"><path d="m15 18-6-6 6-6" /></svg>
            {locale === "fr" ? "Retour à l'événement" : "Back to event"}
          </Link>

          {/* Event header */}
          <div className={`${card} flex flex-col gap-4 p-5 sm:flex-row sm:items-center`}>
            <div className="min-w-0 flex-1">
              <p className={`text-xs uppercase tracking-[0.18em] ${mutedSm}`}>{locale === "fr" ? "Gestion de l'événement" : "Event management"}</p>
              <h1 className="truncate text-xl font-black tracking-tight">{slug}</h1>
            </div>
            <Link
              href={`/events/${slug}`}
              className={`shrink-0 rounded-xl border px-4 py-2 text-xs font-semibold transition ${isDark ? "border-white/15 text-zinc-300 hover:border-white/30" : "border-stone-300 text-stone-600 hover:border-stone-500"}`}
            >
              {locale === "fr" ? "Voir la page" : "View page"}
            </Link>
          </div>

          {/* Tabs */}
          <div className="flex overflow-x-auto gap-1 pb-1">
            {TABS.map((tab) => {
              const isActive = currentTab === tab.key || (currentTab === slug && tab.key === "edit");
              const label = locale === "fr" ? tab.labelFr : tab.labelEn;
              return (
                <Link
                  key={tab.key}
                  href={`/events/${slug}/${tab.key}`}
                  className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
                    isActive
                      ? isDark ? "bg-white/10 text-white border border-white/20" : "bg-white text-stone-950 border border-stone-300 shadow-sm"
                      : isDark ? "text-zinc-400 hover:bg-white/5 hover:text-white" : "text-stone-500 hover:bg-stone-200 hover:text-stone-950"
                  }`}
                >
                  {tab.icon}
                  <span className="hidden sm:inline">{label}</span>
                </Link>
              );
            })}
          </div>

          {/* Page content */}
          {children}

        </div>
      </section>

      <FooterSection />
    </main>
  );
}
