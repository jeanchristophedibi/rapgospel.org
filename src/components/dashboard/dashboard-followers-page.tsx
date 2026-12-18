"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { BackLink } from "@/components/ui/back-link";
import { usePreferences } from "@/components/ui/preferences-provider";
import { fetchDashboardSummary } from "@/lib/api/social-dashboard";
import type { SessionUser } from "@/lib/auth-constants";

export function DashboardFollowersPage({ user }: { user: SessionUser }) {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";
  const [followersCount, setFollowersCount] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const copy = locale === "fr"
    ? {
        back: "Tableau de bord",
        title: "Abonnes",
        subtitle: "Résumé de votre audience actuelle.",
        empty: "Aucune liste détaillée disponible pour le moment sur cette route.",
        label: "Audience",
        total: "Total abonnes",
        status: "État",
        pending: "Liste détaillée bientôt",
      }
    : {
        back: "Dashboard",
        title: "Followers",
        subtitle: "Summary of your current audience.",
        empty: "No detailed followers list is available on this route yet.",
        label: "Audience",
        total: "Total followers",
        status: "Status",
        pending: "Detailed list soon",
      };

  useEffect(() => {
    fetchDashboardSummary()
      .then((summary) => setFollowersCount(summary.followers_count))
      .catch((error) => setErrorMessage(error instanceof Error ? error.message : "Unable to load followers summary."));
  }, []);

  const card = isDark ? "rounded-[1.75rem] border border-white/10 bg-zinc-950/85 p-5 sm:p-6 md:p-8" : "rounded-[1.75rem] border border-stone-200 bg-white p-5 sm:p-6 md:p-8";
  const statCard = isDark ? "rounded-[1.25rem] border border-white/10 bg-black/35 p-4" : "rounded-[1.25rem] border border-stone-200 bg-stone-50 p-4";
  const muted = isDark ? "text-zinc-400" : "text-stone-500";
  const mutedSm = isDark ? "text-zinc-500" : "text-stone-400";
  const subLabel = isDark ? "text-xs uppercase tracking-[0.18em] text-zinc-500" : "text-xs uppercase tracking-[0.18em] text-stone-400";

  return (
    <DashboardShell user={user}>
      <div className="space-y-6">
        <BackLink href="/dashboard" label={copy.back} isDark={isDark} />

        <div className={card}>
          <p className={`text-xs uppercase tracking-[0.2em] ${mutedSm}`}>{copy.label}</p>
          <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">{copy.title}</h1>
          <p className={`mt-2 text-sm ${muted}`}>{copy.subtitle}</p>
          <p className={`mt-3 text-xs ${mutedSm}`}>@{user.name} · {user.role}</p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          <div className={statCard}>
            <p className={subLabel}>{copy.total}</p>
            <p className="mt-3 text-3xl font-black tracking-tight">{followersCount ?? 0}</p>
          </div>
          <div className={statCard}>
            <p className={subLabel}>{copy.status}</p>
            <p className="mt-3 text-3xl font-black tracking-tight">{errorMessage ? "!" : "OK"}</p>
          </div>
        </div>

        <div className={card}>
          <p className={subLabel}>{copy.title}</p>
          {errorMessage ? (
            <p className="mt-6 text-sm text-rose-500">{errorMessage}</p>
          ) : (
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <div className={statCard}>
                <p className={subLabel}>{copy.total}</p>
                <p className="mt-2 text-4xl font-black">{followersCount ?? 0}</p>
              </div>
              <div className={statCard}>
                <p className={`text-sm leading-6 ${muted}`}>{copy.pending}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
