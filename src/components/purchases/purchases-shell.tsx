"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BackLink } from "@/components/ui/back-link";
import { usePreferences } from "@/components/ui/preferences-provider";
import { NavbarSection } from "@/components/sections/navbar-section";
import { FooterSection } from "@/components/sections/footer-section";

const tabs = [
  { label: "All", labelFr: "Tout", href: "/dashboard/purchases" },
  { label: "Music", labelFr: "Musique", href: "/dashboard/purchases/music" },
  { label: "Tickets", labelFr: "Billets", href: "/dashboard/purchases/tickets" },
  { label: "Products", labelFr: "Produits", href: "/dashboard/purchases/products" },
];

export function PurchasesShell({ children, embedded = false }: { children: React.ReactNode; embedded?: boolean }) {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";
  const pathname = usePathname();

  const bg = isDark ? "bg-zinc-950 text-white" : "bg-stone-50 text-stone-950";
  const headerBg = isDark ? "border-b border-white/10 bg-zinc-950/90" : "border-b border-stone-200 bg-white";
  const muted = isDark ? "text-zinc-400" : "text-stone-500";
  const mutedSm = isDark ? "text-zinc-500" : "text-stone-400";
  const card = isDark ? "rounded-[1.75rem] border border-white/10 bg-zinc-950/85 p-5 sm:p-6 md:p-8" : "rounded-[1.75rem] border border-stone-200 bg-white p-5 sm:p-6 md:p-8";
  const backLabel = locale === "fr" ? "Tableau de bord" : "Dashboard";
  const title = locale === "fr" ? "Mes achats" : "My purchases";
  const subtitle = locale === "fr" ? "Historique de vos commandes et téléchargements." : "Your order history and downloads.";

  const content = (
    <>
      <div className={embedded ? "px-0 py-0" : headerBg}>
        <div className={embedded ? "mx-auto max-w-5xl space-y-6 px-4" : "mx-auto max-w-5xl px-4 pb-0 pt-6 sm:pt-8"}>
          {embedded ? (
            <div className="space-y-6">
              <BackLink href="/dashboard" label={backLabel} isDark={isDark} />
              <div className={card}>
                <p className={`text-xs uppercase tracking-[0.2em] ${mutedSm}`}>{locale === "fr" ? "Bibliotheque" : "Library"}</p>
                <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">{title}</h1>
                <p className={`mt-2 text-sm ${muted}`}>{subtitle}</p>
              </div>
            </div>
          ) : (
            <>
              <h1 className="text-3xl font-black tracking-tight">{title}</h1>
              <p className={`mt-1 mb-5 text-sm ${muted}`}>{subtitle}</p>
            </>
          )}
          <div className="flex gap-2 overflow-x-auto pb-1">
            {tabs.map((tab) => {
              const isActive = pathname === tab.href;
              const label = locale === "fr" ? tab.labelFr : tab.label;
              return (
                <Link key={tab.href} href={tab.href}
                  className={`shrink-0 rounded-full border px-4 py-2.5 text-sm font-semibold transition ${
                    isActive
                      ? isDark ? "border-white/20 bg-white text-black" : "border-stone-950 bg-stone-950 text-white"
                      : isDark ? "border-white/10 bg-white/5 text-zinc-400 hover:text-zinc-200" : "border-stone-300 bg-white text-stone-500 hover:text-stone-700"
                  }`}>
                  {label}
                </Link>
              );
            })}
          </div>
        </div>
      </div>
      <div className={embedded ? "mx-auto max-w-5xl px-4 py-6 sm:py-8" : "mx-auto max-w-5xl px-4 py-6 sm:py-8"}>{children}</div>
    </>
  );

  if (embedded) {
    return <div className={bg}>{content}</div>;
  }

  return (
    <div className={`min-h-screen ${bg}`}>
      <NavbarSection />
      {content}
      <FooterSection />
    </div>
  );
}
