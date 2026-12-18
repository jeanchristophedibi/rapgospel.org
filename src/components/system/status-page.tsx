"use client";

import Link from "next/link";
import { NavbarSection } from "@/components/sections/navbar-section";
import { FooterSection } from "@/components/sections/footer-section";
import { usePreferences } from "@/components/ui/preferences-provider";

type StatusPageProps = {
  code: "404" | "500";
  title: string;
  description: string;
  primaryHref?: string;
  primaryLabel: string;
  secondaryHref?: string;
  secondaryLabel: string;
  onSecondaryClick?: () => void;
};

export function StatusPage({
  code,
  title,
  description,
  primaryHref = "/",
  primaryLabel,
  secondaryHref = "/search",
  secondaryLabel,
  onSecondaryClick,
}: StatusPageProps) {
  const { theme } = usePreferences();
  const isDark = theme === "dark";

  const card = isDark
    ? "rounded-[2rem] border border-white/10 bg-zinc-950/85"
    : "rounded-[2rem] border border-stone-200 bg-white";

  return (
    <main className={isDark ? "min-h-screen bg-black text-white" : "min-h-screen bg-stone-100 text-stone-950"}>
      <NavbarSection />

      <section className="px-4 py-16 sm:px-8 md:py-24">
        <div className="mx-auto max-w-5xl">
          <div className={`${card} overflow-hidden`}>
            <div className="grid gap-0 lg:grid-cols-[0.95fr_minmax(0,1fr)]">
              <div className={isDark ? "relative flex min-h-72 items-end bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.14),transparent_30%),linear-gradient(145deg,#0a0a0a,#18181b)] p-8" : "relative flex min-h-72 items-end bg-[radial-gradient(circle_at_top_left,rgba(0,0,0,0.08),transparent_30%),linear-gradient(145deg,#ffffff,#e7e5e4)] p-8"}>
                <div>
                  <p className={isDark ? "text-xs uppercase tracking-[0.24em] text-zinc-500" : "text-xs uppercase tracking-[0.24em] text-stone-500"}>rapgospel.org</p>
                  <p className="mt-4 text-7xl font-black leading-none tracking-tight md:text-8xl">{code}</p>
                </div>
              </div>

              <div className="flex items-center p-8 md:p-10">
                <div className="max-w-xl">
                  <h1 className="text-3xl font-black tracking-tight md:text-5xl">{title}</h1>
                  <p className={isDark ? "mt-4 text-base leading-7 text-zinc-400" : "mt-4 text-base leading-7 text-stone-600"}>{description}</p>

                  <div className="mt-8 flex flex-wrap gap-3">
                    <Link
                      href={primaryHref}
                      className="rounded-2xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-700"
                    >
                      {primaryLabel}
                    </Link>

                    {onSecondaryClick ? (
                      <button
                        type="button"
                        onClick={onSecondaryClick}
                        className={isDark ? "rounded-2xl border border-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:border-white/25 hover:bg-white/5" : "rounded-2xl border border-stone-300 px-5 py-3 text-sm font-semibold text-stone-950 transition hover:border-stone-500 hover:bg-stone-100"}
                      >
                        {secondaryLabel}
                      </button>
                    ) : (
                      <Link
                        href={secondaryHref}
                        className={isDark ? "rounded-2xl border border-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:border-white/25 hover:bg-white/5" : "rounded-2xl border border-stone-300 px-5 py-3 text-sm font-semibold text-stone-950 transition hover:border-stone-500 hover:bg-stone-100"}
                      >
                        {secondaryLabel}
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <FooterSection />
    </main>
  );
}
