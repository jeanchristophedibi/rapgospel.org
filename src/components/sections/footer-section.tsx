"use client";

import Image from "next/image";
import Link from "next/link";
import { usePreferences } from "@/components/ui/preferences-provider";
import type { Theme } from "@/lib/preferences";

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}

type FooterSectionComponent = () => React.JSX.Element;

function FooterSectionView({ variant }: { variant: Theme }) {
  const { setTheme, locale, setLocale } = usePreferences();
  const isDark = variant === "dark";
  const logoSrc = isDark ? "/brand/mark-light.png" : "/brand/mark-dark.png";
  const border = isDark ? "border-white/10" : "border-stone-200";
  const mutedText = isDark ? "text-zinc-400" : "text-stone-500";
  const bodyText = isDark ? "text-zinc-300" : "text-stone-700";
  const surface = isDark ? "bg-zinc-950 text-white" : "bg-white text-stone-950";
  const card = isDark ? "border-white/10 bg-white/[0.03]" : "border-stone-200 bg-stone-50";
  const linkClass = isDark ? "text-sm text-zinc-300 transition hover:text-white" : "text-sm text-stone-700 transition hover:text-stone-950";
  const headingClass = isDark ? "text-xs font-semibold uppercase tracking-[0.18em] text-zinc-400" : "text-xs font-semibold uppercase tracking-[0.18em] text-stone-500";
  const copy = locale === "fr"
    ? {
        description: "RapGospel Web reste centre sur l'ecoute, les artistes, les sorties et les evenements. Le licensing de beats vit maintenant dans une experience beatstore dediee.",
        discoverBeatstore: "Decouvrir le beatstore",
        listenNow: "Ecouter maintenant",
        copyright: "Tous droits reserves.",
        privacy: "Confidentialite",
        columns: [
          {
            heading: "Ecoute",
            links: [
              { label: "Titres", href: "/tracks" },
              { label: "Playlists", href: "/playlists" },
              { label: "Evenements", href: "/events" },
              { label: "Boutique", href: "/store" },
            ],
          },
          {
            heading: "Artistes",
            links: [
              { label: "Tous les artistes", href: "/artists" },
              { label: "Sorties", href: "/releases" },
              { label: "Dashboard", href: "/dashboard" },
              { label: "Beatstore", href: "/beatstore" },
            ],
          },
          {
            heading: "Plateforme",
            links: [
              { label: "A propos", href: "/about" },
              { label: "API", href: "/api-docs" },
              { label: "Contact", href: "/contact" },
              { label: "Confidentialite", href: "/privacy" },
            ],
          },
        ],
      }
    : {
        description: "RapGospel Web stays focused on listening, artists, releases and events. Beat licensing now lives in a dedicated beatstore experience.",
        discoverBeatstore: "Discover the beatstore",
        listenNow: "Listen now",
        copyright: "All rights reserved.",
        privacy: "Privacy",
        columns: [
          {
            heading: "Listen",
            links: [
              { label: "Tracks", href: "/tracks" },
              { label: "Playlists", href: "/playlists" },
              { label: "Events", href: "/events" },
              { label: "Store", href: "/store" },
            ],
          },
          {
            heading: "Artists",
            links: [
              { label: "All artists", href: "/artists" },
              { label: "Releases", href: "/releases" },
              { label: "Dashboard", href: "/dashboard" },
              { label: "Beatstore", href: "/beatstore" },
            ],
          },
          {
            heading: "Platform",
            links: [
              { label: "About", href: "/about" },
              { label: "API", href: "/api-docs" },
              { label: "Contact", href: "/contact" },
              { label: "Privacy", href: "/privacy" },
            ],
          },
        ],
      };

  return (
    <footer className={`border-t ${border} ${surface}`} aria-labelledby="footer-heading">
      <h2 id="footer-heading" className="sr-only">Footer</h2>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8 lg:py-20">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
          <div className={`rounded-[2rem] border p-6 sm:p-8 ${card}`}>
            <Image src={logoSrc} alt="rapgospel.org" width={132} height={36} className="h-9 w-auto" />
            <p className={`mt-5 max-w-xl text-sm leading-7 ${bodyText}`}>
              {copy.description}
            </p>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link
                href="/beatstore"
                className={isDark ? "inline-flex items-center justify-center rounded-full bg-white px-5 py-3 text-sm font-semibold text-black hover:bg-zinc-200" : "inline-flex items-center justify-center rounded-full bg-stone-950 px-5 py-3 text-sm font-semibold text-white hover:bg-stone-800"}
              >
                {copy.discoverBeatstore}
              </Link>
              <Link
                href="/tracks"
                className={isDark ? "inline-flex items-center justify-center rounded-full border border-white/15 px-5 py-3 text-sm font-semibold text-white hover:bg-white/5" : "inline-flex items-center justify-center rounded-full border border-stone-300 px-5 py-3 text-sm font-semibold text-stone-900 hover:bg-white"}
              >
                {copy.listenNow}
              </Link>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {copy.columns.map((col) => (
              <div key={col.heading} className={`rounded-[1.5rem] border p-5 ${card}`}>
                <p className={headingClass}>{col.heading}</p>
                <ul className="mt-4 space-y-3">
                  {col.links.map(({ label, href }) => (
                    <li key={label}>
                      <Link href={href} className={linkClass}>
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className={`mt-6 rounded-[1.5rem] border p-4 sm:p-5 ${card}`}>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className={`text-xs ${mutedText}`}>&copy; {new Date().getFullYear()} rapgospel.org. {copy.copyright}</p>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setLocale(locale === "fr" ? "en" : "fr")}
                className={isDark ? "rounded-full border border-white/10 px-3 py-2 text-xs font-semibold text-zinc-300 hover:border-white/25 hover:text-white" : "rounded-full border border-stone-300 px-3 py-2 text-xs font-semibold text-stone-700 hover:border-stone-400 hover:text-stone-950"}
              >
                {locale === "fr" ? "EN" : "FR"}
              </button>
              <button
                type="button"
                onClick={() => setTheme(isDark ? "light" : "dark")}
                aria-label="Toggle theme"
                className={isDark ? "flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-zinc-300 hover:border-white/25 hover:text-white" : "flex h-9 w-9 items-center justify-center rounded-full border border-stone-300 text-stone-700 hover:border-stone-400 hover:text-stone-950"}
              >
                {isDark ? <SunIcon /> : <MoonIcon />}
              </button>
              <Link
                href="/privacy"
                className={isDark ? "rounded-full border border-white/10 px-3 py-2 text-xs font-semibold text-zinc-300 hover:border-white/25 hover:text-white" : "rounded-full border border-stone-300 px-3 py-2 text-xs font-semibold text-stone-700 hover:border-stone-400 hover:text-stone-950"}
              >
                {copy.privacy}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

function DarkFooterSection() {
  return <FooterSectionView variant="dark" />;
}

function LightFooterSection() {
  return <FooterSectionView variant="light" />;
}

const footerSectionsByTheme: Record<Theme, FooterSectionComponent> = {
  dark: DarkFooterSection,
  light: LightFooterSection,
};

export function FooterSection() {
  const { theme } = usePreferences();
  const Component = footerSectionsByTheme[theme] ?? DarkFooterSection;

  return <Component />;
}
