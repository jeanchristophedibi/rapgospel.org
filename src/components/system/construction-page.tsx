"use client";

import Link from "next/link";
import { FooterSection } from "@/components/sections/footer-section";
import { NavbarSection } from "@/components/sections/navbar-section";
import { AppLoader } from "@/components/ui/app-loader";
import { usePreferences } from "@/components/ui/preferences-provider";
import { useState } from "react";

type ConstructionPageProps = {
  title?: string;
  description?: string;
  primaryHref?: string;
  primaryLabel?: string;
  secondaryHref?: string;
  secondaryLabel?: string;
  onSecondaryClick?: () => void;
};

function WrenchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-10 w-10">
      <path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17v3h3l5.3-5.3a4 4 0 0 0 5.4-5.4l-2.2 2.2-2.5-.4-.4-2.5z" />
    </svg>
  );
}

export function ConstructionPage({
  title,
  description,
  primaryHref = "/",
  primaryLabel,
  secondaryHref = "/tracks",
  secondaryLabel,
  onSecondaryClick,
}: ConstructionPageProps) {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";
  const [isReloading, setIsReloading] = useState(false);

  const copy = locale === "fr"
    ? {
        title: title ?? "Page en construction",
        description: description ?? "Cette page depend encore de plusieurs blocs API qui ne retournent pas encore de contenu. Elle sera visible ici dès que les données seront prêtes.",
        primaryLabel: primaryLabel ?? "Retour a l'accueil",
        secondaryLabel: secondaryLabel ?? "Ouvrir les titres",
        eyebrow: "Contenu en preparation",
      }
    : {
        title: title ?? "Page under construction",
        description: description ?? "This page still depends on several API sections that do not return content yet. It will appear here as soon as the data is ready.",
        primaryLabel: primaryLabel ?? "Back home",
        secondaryLabel: secondaryLabel ?? "Open tracks",
        eyebrow: "Content in progress",
      };

  return (
    <>
      <main className={isDark ? "min-h-screen bg-black text-white" : "min-h-screen bg-stone-100 text-stone-950"}>
        <NavbarSection />

        <section className="px-4 py-8 sm:px-8 sm:py-12">
          <div className="mx-auto max-w-7xl space-y-6">
            <div className={isDark ? "overflow-hidden rounded-[2rem] border border-white/10 bg-zinc-950/80 p-5 sm:p-8" : "overflow-hidden rounded-[2rem] border border-stone-200 bg-white p-5 sm:p-8"}>
              <p className={isDark ? "text-xs uppercase tracking-[0.24em] text-zinc-400" : "text-xs uppercase tracking-[0.24em] text-stone-500"}>{copy.eyebrow}</p>
              <div className="mt-4 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
                <div className="max-w-3xl">
                  <h1 className={isDark ? "text-2xl font-black tracking-tight text-white sm:text-4xl" : "text-2xl font-black tracking-tight text-stone-950 sm:text-4xl"}>{copy.title}</h1>
                  <p className={isDark ? "mt-4 text-sm leading-7 text-zinc-300 sm:text-base" : "mt-4 text-sm leading-7 text-stone-600 sm:text-base"}>{copy.description}</p>
                </div>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <Link href={primaryHref} className={isDark ? "inline-flex w-full justify-center rounded-full border border-white/15 px-5 py-3 text-center text-sm font-semibold text-white transition hover:bg-white/5 sm:w-auto" : "inline-flex w-full justify-center rounded-full border border-stone-300 px-5 py-3 text-center text-sm font-semibold text-stone-900 transition hover:bg-stone-100 sm:w-auto"}>
                    {copy.primaryLabel}
                  </Link>
                  {onSecondaryClick ? (
                    <button
                      type="button"
                      onClick={() => {
                        if (isReloading) {
                          return;
                        }

                        setIsReloading(true);
                        window.setTimeout(() => {
                          onSecondaryClick();
                        }, 320);
                      }}
                      className={isDark ? "inline-flex w-full justify-center rounded-full bg-white px-5 py-3 text-center text-sm font-semibold text-black transition hover:bg-zinc-200 sm:w-auto" : "inline-flex w-full justify-center rounded-full bg-stone-950 px-5 py-3 text-center text-sm font-semibold text-white transition hover:bg-stone-800 sm:w-auto"}
                    >
                      {copy.secondaryLabel}
                    </button>
                  ) : (
                    <Link href={secondaryHref} className={isDark ? "inline-flex w-full justify-center rounded-full bg-white px-5 py-3 text-center text-sm font-semibold text-black transition hover:bg-zinc-200 sm:w-auto" : "inline-flex w-full justify-center rounded-full bg-stone-950 px-5 py-3 text-center text-sm font-semibold text-white transition hover:bg-stone-800 sm:w-auto"}>
                      {copy.secondaryLabel}
                    </Link>
                  )}
                </div>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
              <div className={isDark ? "overflow-hidden rounded-[2rem] border border-white/10 bg-[linear-gradient(135deg,rgba(255,255,255,0.08),rgba(255,255,255,0.02))]" : "overflow-hidden rounded-[2rem] border border-stone-200 bg-[linear-gradient(135deg,rgba(255,255,255,0.96),rgba(245,245,244,0.92))]"}>
                <div className={isDark ? "relative min-h-[20rem] bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.16),transparent_34%),linear-gradient(145deg,#0a0a0a,#18181b)] p-6 sm:p-8" : "relative min-h-[20rem] bg-[radial-gradient(circle_at_top_left,rgba(0,0,0,0.08),transparent_34%),linear-gradient(145deg,#ffffff,#e7e5e4)] p-6 sm:p-8"}>
                  <div className={`flex h-20 w-20 items-center justify-center rounded-[1.5rem] border ${isDark ? "border-white/10 bg-white/5 text-white" : "border-stone-200 bg-white/80 text-stone-900"}`}>
                    <WrenchIcon />
                  </div>
                  <div className="absolute bottom-6 left-6 right-6 sm:bottom-8 sm:left-8 sm:right-8">
                    <p className={isDark ? "text-xs uppercase tracking-[0.24em] text-zinc-500" : "text-xs uppercase tracking-[0.24em] text-stone-500"}>rapgospel.org</p>
                    <p className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">{locale === "fr" ? "Maintenance" : "Maintenance"}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className={isDark ? "rounded-[1.5rem] border border-white/10 bg-zinc-950/80 p-5" : "rounded-[1.5rem] border border-stone-200 bg-white p-5"}>
                  <p className={isDark ? "text-xs uppercase tracking-[0.18em] text-zinc-500" : "text-xs uppercase tracking-[0.18em] text-stone-500"}>{locale === "fr" ? "État" : "Status"}</p>
                  <p className="mt-3 text-lg font-bold tracking-tight">{locale === "fr" ? "Les blocs API reviennent vides ou indisponibles." : "API blocks are returning empty or unavailable."}</p>
                </div>
                <div className={isDark ? "rounded-[1.5rem] border border-white/10 bg-zinc-950/80 p-5" : "rounded-[1.5rem] border border-stone-200 bg-white p-5"}>
                  <p className={isDark ? "text-xs uppercase tracking-[0.18em] text-zinc-500" : "text-xs uppercase tracking-[0.18em] text-stone-500"}>{locale === "fr" ? "Action" : "Action"}</p>
                  <p className={isDark ? "mt-3 text-sm leading-7 text-zinc-300" : "mt-3 text-sm leading-7 text-stone-600"}>{locale === "fr" ? "Tu peux recharger la page ou revenir sur une section déjà alimentée pendant que les données sont en cours de stabilisation." : "You can reload the page or return to an already populated section while data is stabilizing."}</p>
                </div>
                <div className={isDark ? "rounded-[1.5rem] border border-white/10 bg-zinc-950/80 p-5" : "rounded-[1.5rem] border border-stone-200 bg-white p-5"}>
                  <p className={isDark ? "text-xs uppercase tracking-[0.18em] text-zinc-500" : "text-xs uppercase tracking-[0.18em] text-stone-500"}>{locale === "fr" ? "Mode" : "Mode"}</p>
                  <p className="mt-3 text-lg font-bold tracking-tight">{locale === "fr" ? "Experience publique epuree" : "Clean public experience"}</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <FooterSection />
      </main>

      {isReloading ? <AppLoader /> : null}
    </>
  );
}
