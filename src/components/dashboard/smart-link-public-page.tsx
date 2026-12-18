"use client";

import Image from "next/image";
import Link from "next/link";
import { ShareButton } from "@/components/ui/share-button";
import type { SmartLinkDetail } from "@/lib/api/smart-links";

function formatPlatformName(value: string) {
  if (!value) {
    return "Plateforme";
  }

  return value
    .split(/[-_ ]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function normalizePlatform(value: string) {
  return value.trim().toLowerCase().replace(/[\s_]+/g, "-");
}

function getPlatformTheme(value: string) {
  const platform = normalizePlatform(value);

  switch (platform) {
    case "spotify":
      return { bg: "bg-[#1db954]", fg: "text-white", short: "SP" };
    case "apple-music":
    case "apple":
      return { bg: "bg-[#fa243c]", fg: "text-white", short: "AM" };
    case "youtube":
    case "youtube-music":
    case "youtubemusic":
      return { bg: "bg-[#ff0033]", fg: "text-white", short: "YT" };
    case "deezer":
      return { bg: "bg-[#7c3aed]", fg: "text-white", short: "DZ" };
    case "soundcloud":
      return { bg: "bg-[#ff6a00]", fg: "text-white", short: "SC" };
    case "audiomack":
      return { bg: "bg-[#f4c20d]", fg: "text-stone-950", short: "AU" };
    case "boomplay":
      return { bg: "bg-[#16a34a]", fg: "text-white", short: "BP" };
    default:
      return {
        bg: "bg-stone-900",
        fg: "text-white",
        short: formatPlatformName(value).slice(0, 2).toUpperCase() || "PL",
      };
  }
}

function PlatformMark({ platform }: { platform: string }) {
  const theme = getPlatformTheme(platform);

  return (
    <div className={`flex h-12 w-12 items-center justify-center rounded-2xl text-[11px] font-black uppercase tracking-[0.18em] ${theme.bg} ${theme.fg}`}>
      {theme.short}
    </div>
  );
}

export function SmartLinkPublicPage({ project }: { project: SmartLinkDetail }) {
  const activeLinks = [...project.links]
    .filter((link) => link.isActive)
    .sort((a, b) => {
      if (a.isFeatured && !b.isFeatured) {
        return -1;
      }

      if (!a.isFeatured && b.isFeatured) {
        return 1;
      }

      return a.position - b.position;
    });
  const isLight = project.themeMode !== "dark";
  const artistName = project.artist.name || project.artist.username;
  const surface = isLight
    ? "border-stone-200 bg-white/84 text-stone-950 shadow-[0_32px_120px_rgba(126,76,29,0.14)]"
    : "border-white/10 bg-black/45 text-white shadow-[0_32px_120px_rgba(0,0,0,0.5)]";
  const softText = isLight ? "text-stone-500" : "text-zinc-400";
  const bodyText = isLight ? "text-stone-600" : "text-zinc-300";

  return (
    <main className={isLight ? "min-h-screen overflow-hidden bg-[linear-gradient(180deg,#f5eee5_0%,#f1dfc4_35%,#faf7f2_100%)] px-4 py-6 text-stone-950 sm:px-8 sm:py-10" : "min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top,#6b3e20_0%,#15100c_42%,#040404_100%)] px-4 py-6 text-white sm:px-8 sm:py-10"}>
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className={isLight ? "absolute left-[-6rem] top-[-4rem] h-64 w-64 rounded-full bg-[#f4c888]/35 blur-3xl" : "absolute left-[-6rem] top-[-4rem] h-64 w-64 rounded-full bg-[#f08a3c]/18 blur-3xl"} />
        <div className={isLight ? "absolute right-[-5rem] top-20 h-72 w-72 rounded-full bg-[#d3e9ff]/30 blur-3xl" : "absolute right-[-5rem] top-20 h-72 w-72 rounded-full bg-[#355e86]/18 blur-3xl"} />
      </div>

      <div className="relative mx-auto max-w-3xl">
        <section className={`overflow-hidden rounded-[2.2rem] border backdrop-blur ${surface}`}>
          <div className="p-5 sm:p-7">
            <div className="flex flex-col items-center text-center">
              <div className="relative h-56 w-56 overflow-hidden rounded-[2rem] shadow-[0_24px_70px_rgba(0,0,0,0.18)] sm:h-72 sm:w-72">
                <Image src={project.coverUrl} alt={project.title} fill unoptimized className="object-cover" />
              </div>

              <p className={`mt-6 text-[11px] font-semibold uppercase tracking-[0.28em] ${softText}`}>
                @{project.artist.username}
              </p>
              <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">{project.title}</h1>
              <p className="mt-3 text-lg font-medium">{artistName}</p>
              <p className={`mt-4 max-w-2xl text-sm leading-8 sm:text-base ${bodyText}`}>
                {project.description || "Choisis ta plateforme et ouvre directement le projet sur le service de ton choix."}
              </p>

              <div className="mt-8">
                <ShareButton
                  isDark={!isLight}
                  label="Share"
                  copiedLabel="Copie !"
                  url={project.publicUrl}
                  className={isLight
                    ? "flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-5 py-3 text-sm font-semibold text-stone-900 transition hover:border-stone-500 hover:bg-stone-100 active:scale-95"
                    : "flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition hover:border-white/30 hover:bg-white/10 active:scale-95"}
                />
              </div>
            </div>

            <div className="mt-10 grid gap-3">
              {activeLinks.map((link) => (
                <Link
                  key={link.id}
                  href={link.redirectUrl}
                  className={isLight ? "group grid grid-cols-[auto_1fr_auto] items-center gap-4 rounded-[1.45rem] border border-stone-200 bg-stone-50/95 px-4 py-4 transition hover:-translate-y-0.5 hover:border-stone-400 hover:bg-white" : "group grid grid-cols-[auto_1fr_auto] items-center gap-4 rounded-[1.45rem] border border-white/10 bg-white/[0.04] px-4 py-4 transition hover:-translate-y-0.5 hover:border-white/25 hover:bg-white/[0.08]"}
                >
                  <PlatformMark platform={link.platform} />
                  <div className="min-w-0 text-left">
                    <p className="truncate text-base font-bold">{formatPlatformName(link.platform)}</p>
                    <p className={`mt-1 text-xs uppercase tracking-[0.18em] ${softText}`}>Open now</p>
                  </div>
                  <span className={isLight ? "text-xs font-semibold uppercase tracking-[0.2em] text-stone-500 transition group-hover:text-stone-950" : "text-xs font-semibold uppercase tracking-[0.2em] text-zinc-400 transition group-hover:text-white"}>
                    Open
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

export function SmartLinkNotFoundPage({ message }: { message: string }) {
  return (
    <main className="min-h-screen bg-stone-100 px-4 py-10 text-stone-950 sm:px-8">
      <div className="mx-auto max-w-3xl rounded-[2rem] border border-stone-200 bg-white p-8">
        <p className="text-xs uppercase tracking-[0.22em] text-stone-400">Smart Link</p>
        <h1 className="mt-3 text-3xl font-black tracking-tight">Projet introuvable</h1>
        <p className="mt-3 text-sm leading-7 text-stone-600">{message}</p>
      </div>
    </main>
  );
}
