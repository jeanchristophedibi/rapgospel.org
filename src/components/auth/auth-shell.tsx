"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ApplePillSwitch } from "@/components/ui/apple-switch";
import { usePreferences } from "@/components/ui/preferences-provider";

type AuthShellProps = {
  title: string;
  subtitle: string;
  children: ReactNode;
  asideTitle?: string;
  asideText?: string;
  asideImageSrc?: string;
  asideImageAlt?: string;
  compact?: boolean;
  compactWidthClassName?: string;
};

export function AuthShell({
  title,
  subtitle,
  children,
  asideTitle,
  asideText,
  asideImageSrc = "/images/default-sq4.jpg",
  asideImageAlt = "RapGospel visual",
  compact = false,
  compactWidthClassName = "max-w-md",
}: AuthShellProps) {
  const { locale, setLocale, theme, setTheme } = usePreferences();
  const isDark = theme === "dark";
  const logoSrc = isDark ? "/brand/mark-light.png" : "/brand/mark-dark.png";

  return (
    <main className={isDark ? "min-h-screen bg-black text-white" : "min-h-screen bg-stone-100 text-stone-950"}>
      <div className={`grid min-h-screen ${compact ? "place-items-center px-4 py-12" : "lg:grid-cols-2"}`}>
        <section className={`relative z-10 ${compact ? `w-full ${compactWidthClassName}` : "flex items-center px-4 py-12 sm:px-8 lg:px-16 xl:px-24"}`}>
          <div className="w-full">
            <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
              <Link href="/" className="inline-flex items-center gap-3">
                <Image src={logoSrc} alt="rapgospel.org" width={36} height={36} className="h-9 w-auto" />
                <span className={isDark ? "text-lg font-black italic uppercase tracking-tight text-white [font-family:var(--font-archivo)] [font-stretch:125%]" : "text-lg font-black italic uppercase tracking-tight text-stone-900 [font-family:var(--font-archivo)] [font-stretch:125%]"}>
                  Rap Gospel
                </span>
              </Link>

              <div className="flex flex-wrap items-center gap-2">
                <ApplePillSwitch
                  value={locale}
                  onChange={setLocale}
                  isDark={isDark}
                  ariaLabel={locale === "fr" ? "Choix de la langue" : "Language switch"}
                  className="min-w-[86px]"
                  options={[
                    { value: "fr", label: "FR" },
                    { value: "en", label: "EN" },
                  ]}
                />

                <ApplePillSwitch
                  value={theme}
                  onChange={setTheme}
                  isDark={isDark}
                  ariaLabel={locale === "fr" ? "Choix du theme" : "Theme switch"}
                  className="min-w-[96px]"
                  options={[
                    { value: "light", label: "Light" },
                    { value: "dark", label: "Dark" },
                  ]}
                />
              </div>
            </div>

            <div className={`${compact ? "w-full rounded-3xl p-6 sm:p-8 md:p-10" : "max-w-xl rounded-3xl p-6 sm:p-8 md:p-10"} ${isDark ? "border border-white/10 bg-zinc-950/90 shadow-2xl shadow-black/40" : "border border-stone-300 bg-white shadow-2xl shadow-stone-300/40"}`}>
              <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h1>
              <p className={isDark ? "mt-3 text-sm leading-6 text-zinc-400" : "mt-3 text-sm leading-6 text-stone-600"}>{subtitle}</p>
              <div className="mt-8">{children}</div>
            </div>
          </div>
        </section>

        {!compact && (
          <aside className="relative hidden overflow-hidden lg:block">
            <Image
              src={asideImageSrc}
              alt={asideImageAlt}
              fill
              priority
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-br from-black/35 via-black/50 to-brand-700/70" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(255,255,255,0.22),_transparent_32%),radial-gradient(circle_at_bottom_right,_rgba(164, 238, 34,0.35),_transparent_28%)]" />
            <div className="absolute inset-x-10 bottom-10 rounded-[2rem] border border-white/15 bg-black/35 p-8 backdrop-blur-md xl:inset-x-14 xl:bottom-14">
              <p className="text-xs uppercase tracking-[0.32em] text-zinc-300">{locale === "fr" ? "Acces communaute" : "Community access"}</p>
              <h2 className="mt-4 text-3xl font-black tracking-tight xl:text-4xl">{asideTitle}</h2>
              <p className="mt-4 max-w-lg text-base leading-7 text-zinc-200">{asideText}</p>
            </div>
          </aside>
        )}
      </div>
    </main>
  );
}
