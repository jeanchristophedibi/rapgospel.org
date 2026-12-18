"use client";

import Link from "next/link";
import { NavbarSection } from "@/components/sections/navbar-section";
import { FooterSection } from "@/components/sections/footer-section";
import { usePreferences } from "@/components/ui/preferences-provider";

export function AccountConnectionsPage() {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";
  const connections: Array<{ id: string; platform: string; status: "approved" | "pending" | "expired"; handle: string; note: string }> = [];

  const copy = locale === "fr"
    ? {
        label: "Social",
        title: "Connexions de comptes",
        sub: "Suivez les intégrations externes dès que le vrai flux OAuth sera branché.",
        approve: "Approuver",
        approved: "Approuve",
        pending: "En attente",
        expired: "Expire",
        empty: "Aucune connexion disponible pour le moment.",
      }
    : {
        label: "Social",
        title: "Account connections",
        sub: "Review external integrations once the real OAuth flow is connected.",
        approve: "Approve",
        approved: "Approved",
        pending: "Pending",
        expired: "Expired",
        empty: "No connections available yet.",
      };

  return (
    <main className={isDark ? "min-h-screen bg-black pb-24 text-white" : "min-h-screen bg-stone-100 pb-24 text-stone-950"}>
      <NavbarSection />

      <section className="px-4 py-12 sm:px-8">
        <div className="mx-auto max-w-6xl">
          <p className={isDark ? "text-xs uppercase tracking-[0.22em] text-zinc-500" : "text-xs uppercase tracking-[0.22em] text-stone-500"}>{copy.label}</p>
          <h1 className="mt-3 text-4xl font-black tracking-tight md:text-5xl">{copy.title}</h1>
          <p className={isDark ? "mt-3 max-w-3xl text-sm leading-7 text-zinc-300" : "mt-3 max-w-3xl text-sm leading-7 text-stone-600"}>{copy.sub}</p>

          <div className="mt-8 grid gap-4">
            {connections.length === 0 ? (
              <div className={isDark ? "rounded-[2rem] border border-dashed border-white/10 bg-zinc-950/85 p-8 text-sm text-zinc-300" : "rounded-[2rem] border border-dashed border-stone-300 bg-white p-8 text-sm text-stone-700"}>
                {copy.empty}
              </div>
            ) : connections.map((connection) => (
              <div key={connection.id} className={isDark ? "rounded-[2rem] border border-white/10 bg-zinc-950/85 p-6" : "rounded-[2rem] border border-stone-300 bg-white p-6"}>
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <h2 className="text-2xl font-black tracking-tight">{connection.platform}</h2>
                      <span className={connection.status === "approved"
                        ? "rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-emerald-400"
                        : connection.status === "pending"
                          ? "rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-amber-400"
                          : "rounded-full border border-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-zinc-400"}>
                        {connection.status === "approved" ? copy.approved : connection.status === "pending" ? copy.pending : copy.expired}
                      </span>
                    </div>
                    <p className="mt-3 text-sm font-semibold">{connection.handle}</p>
                    <p className={isDark ? "mt-2 text-sm leading-7 text-zinc-300" : "mt-2 text-sm leading-7 text-stone-700"}>{connection.note}</p>
                  </div>
                  <div className="shrink-0">
                    <Link href={`/account_connections/${connection.id}/approve`} className="inline-flex rounded-full bg-[#e72f89] px-5 py-3 text-sm font-semibold text-white transition hover:brightness-110">
                      {copy.approve}
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <FooterSection />
    </main>
  );
}
