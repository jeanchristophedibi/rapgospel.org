"use client";

import Image from "next/image";
import Link from "next/link";
import { usePreferences } from "@/components/ui/preferences-provider";
import type { Theme } from "@/lib/preferences";
import { WEB_APP } from "@/lib/site";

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
  const muted = isDark ? "text-zinc-400" : "text-stone-600";
  const surface = isDark ? "bg-[#141414] text-white" : "bg-stone-100 text-stone-950";
  const linkClass = `inline-flex min-h-11 items-center text-sm transition ${isDark ? "text-zinc-300 hover:text-white" : "text-stone-700 hover:text-stone-950"}`;
  const ghost = isDark ? "border-white/15 text-zinc-300 hover:border-white/40 hover:text-white" : "border-stone-300 text-stone-700 hover:border-stone-600 hover:text-stone-950";
  const copy = locale === "fr"
    ? {
        tagline: ["Le rap qui porte la", "foi."],
        listenNow: "Écouter maintenant",
        copyright: "Abidjan",
        columns: [
          { heading: "Écouter", links: [{ label: "Titres", href: "/tracks" }, { label: "Artistes", href: "/artists" }, { label: "Playlists", href: "/playlists" }, { label: "Recherche", href: "/search" }] },
          { heading: "Artistes", links: [{ label: "Sorties", href: "/releases" }, { label: "Proposer un artiste", href: "/artists/recommend" }, { label: "Espace artiste", href: `${WEB_APP}/espace` }] },
          { heading: "Infos", links: [{ label: "Contact", href: "/contact" }, { label: "Confidentialité", href: "/privacy" }, { label: "Conditions", href: "/terms_and_conditions" }, { label: "Cookies", href: "/cookies" }] },
        ],
      }
    : {
        tagline: ["Rap that carries", "faith."],
        listenNow: "Listen now",
        copyright: "Abidjan",
        columns: [
          { heading: "Listen", links: [{ label: "Tracks", href: "/tracks" }, { label: "Artists", href: "/artists" }, { label: "Playlists", href: "/playlists" }, { label: "Search", href: "/search" }] },
          { heading: "Artists", links: [{ label: "Releases", href: "/releases" }, { label: "Suggest an artist", href: "/artists/recommend" }, { label: "Artist space", href: `${WEB_APP}/espace` }] },
          { heading: "Info", links: [{ label: "Contact", href: "/contact" }, { label: "Privacy", href: "/privacy" }, { label: "Terms", href: "/terms_and_conditions" }, { label: "Cookies", href: "/cookies" }] },
        ],
      };

  return (
    <footer className={`border-t ${border} ${surface}`} aria-labelledby="footer-heading">
      <h2 id="footer-heading" className="sr-only">{locale === "fr" ? "Pied de page" : "Footer"}</h2>

      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-8 lg:py-16">
        <div className="grid grid-cols-2 gap-8 lg:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))]">
          <div className="col-span-2 lg:col-span-1">
            <Image src={logoSrc} alt="rapgospel.org" width={132} height={36} className="h-9 w-auto" />
            <p className="mt-6 text-4xl font-black uppercase italic leading-[0.9] [font-family:var(--font-archivo)] [font-stretch:112%] sm:text-5xl">
              {copy.tagline[0]} <span className="text-brand-500">{copy.tagline[1]}</span>
            </p>
            <Link href="/tracks" className={`mt-6 inline-flex min-h-11 items-center rounded-full px-5 text-sm font-semibold ${isDark ? "bg-white text-[#141414]" : "bg-stone-950 text-white"}`}>
              {copy.listenNow}
            </Link>
          </div>

          {copy.columns.map((col) => (
            <div key={col.heading}>
              <p className={`font-mono text-xs uppercase tracking-[0.14em] ${muted}`}>{col.heading}</p>
              <ul className="mt-3 space-y-1">
                {col.links.map(({ label, href }) => (
                  <li key={label}><Link href={href} className={linkClass} {...(href.startsWith(WEB_APP) ? { target: "_blank", rel: "noopener" } : {})}>{label}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className={`mt-10 flex flex-col gap-4 border-t pt-5 sm:flex-row sm:items-center sm:justify-between ${border}`}>
          <p className={`text-xs ${muted}`}>&copy; {new Date().getFullYear()} Rap Gospel · {copy.copyright}</p>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setLocale(locale === "fr" ? "en" : "fr")} className={`min-h-11 rounded-full border px-4 text-xs font-semibold ${ghost}`}>
              {locale === "fr" ? "EN" : "FR"}
            </button>
            <button type="button" onClick={() => setTheme(isDark ? "light" : "dark")} aria-label={locale === "fr" ? "Changer de thème" : "Toggle theme"} className={`flex h-11 w-11 items-center justify-center rounded-full border ${ghost}`}>
              {isDark ? <SunIcon /> : <MoonIcon />}
            </button>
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
