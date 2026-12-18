"use client";

import Image from "next/image";
import Link from "next/link";
import { NavbarSection } from "@/components/sections/navbar-section";
import { FooterSection } from "@/components/sections/footer-section";
import { usePreferences } from "@/components/ui/preferences-provider";

const labels = [
  {
    id: 1,
    slug: "kingdom-sound-records",
    name: "Kingdom Sound Records",
    username: "kingdomsound",
    location: "Atlanta, GA",
    artists: 14,
    releases: 38,
    avatar: "/images/default-sq1.jpg",
    genre: "Rap Gospel",
    verified: true,
  },
  {
    id: 2,
    slug: "faith-frequency",
    name: "Faith Frequency",
    username: "faithfrequency",
    location: "Lagos, Nigeria",
    artists: 8,
    releases: 22,
    avatar: "/images/default-sq2.jpg",
    genre: "Gospel Trap",
    verified: true,
  },
  {
    id: 3,
    slug: "holy-culture-collective",
    name: "Holy Culture Collective",
    username: "holyculturecollective",
    location: "London, UK",
    artists: 20,
    releases: 61,
    avatar: "/images/default-sq3.jpg",
    genre: "UK Gospel Rap",
    verified: false,
  },
  {
    id: 4,
    slug: "prophetic-sound-studio",
    name: "Prophetic Sound Studio",
    username: "propheticsound",
    location: "Abidjan, CI",
    artists: 6,
    releases: 15,
    avatar: "/images/default-sq4.jpg",
    genre: "Rap Gospel Francophone",
    verified: false,
  },
  {
    id: 5,
    slug: "grace-wave-music",
    name: "Grace Wave Music",
    username: "gracewave",
    location: "Paris, France",
    artists: 11,
    releases: 29,
    avatar: "/daniel-schludi-mbGxz7pt0jM-unsplash-sqr-s-bn.png",
    genre: "Gospel Hip-Hop",
    verified: true,
  },
  {
    id: 6,
    slug: "the-remnant-label",
    name: "The Remnant Label",
    username: "theremnant",
    location: "Toronto, Canada",
    artists: 5,
    releases: 13,
    avatar: "/images/default-sq1.jpg",
    genre: "Independent Gospel",
    verified: false,
  },
];

function VerifiedIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-3.5 w-3.5">
      <path d="M9 12l2 2 4-4m6 2a9 9 0 1 1-18 0 9 9 0 0 1 18 0z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function LabelsPage() {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";

  const copy = locale === "fr"
    ? { title: "Labels", sub: "Les maisons de disques et collectifs indépendants présents sur la plateforme.", artists: "artistes", releases: "sorties", view: "Voir le label" }
    : { title: "Labels", sub: "Independent record labels and collectives on the platform.", artists: "artists", releases: "releases", view: "View label" };

  const muted = isDark ? "text-zinc-400" : "text-stone-500";
  const mutedSm = isDark ? "text-zinc-500" : "text-stone-400";

  return (
    <main className={isDark ? "min-h-screen bg-black text-white" : "min-h-screen bg-stone-100 text-stone-950"}>
      <NavbarSection />

      <section className="px-4 py-10 sm:px-8">
        <div className="mx-auto max-w-6xl space-y-8">

          {/* Header */}
          <div>
            <p className={`text-xs uppercase tracking-[0.2em] ${mutedSm}`}>rapgospel.org</p>
            <h1 className="mt-2 text-4xl font-black tracking-tight sm:text-5xl md:text-6xl">{copy.title}</h1>
            <p className={`mt-3 max-w-xl text-sm leading-7 ${muted}`}>{copy.sub}</p>
          </div>

          {/* Featured label */}
          <Link
            href={`/labels/${labels[0].slug}`}
            className={`group flex flex-col overflow-hidden rounded-3xl border transition sm:flex-row ${isDark ? "border-white/10 bg-zinc-950/85 hover:border-white/20" : "border-stone-200 bg-white hover:border-stone-400"}`}
          >
            <div className="relative h-48 sm:h-auto sm:w-64 shrink-0">
              <Image src={labels[0].avatar} alt={labels[0].name} fill className="object-cover" />
            </div>
            <div className="flex flex-col justify-center p-5 sm:p-7 md:p-10">
              <div className="flex items-center gap-2">
                <span className={`rounded-full border px-3 py-1 text-[10px] font-semibold uppercase tracking-widest ${isDark ? "border-white/15 text-zinc-400" : "border-stone-300 text-stone-500"}`}>
                  {labels[0].genre}
                </span>
                {labels[0].verified && (
                  <span className={`flex items-center gap-1 text-xs ${isDark ? "text-zinc-400" : "text-stone-500"}`}>
                    <VerifiedIcon />
                    {locale === "fr" ? "Vérifié" : "Verified"}
                  </span>
                )}
              </div>
              <h2 className="mt-3 text-2xl font-black tracking-tight transition group-hover:opacity-80 md:text-3xl">{labels[0].name}</h2>
              <p className={`mt-1.5 text-sm ${mutedSm}`}>@{labels[0].username} · {labels[0].location}</p>
              <div className={`mt-5 flex flex-col gap-2 text-sm sm:flex-row sm:gap-5 ${muted}`}>
                <span><strong className="font-bold text-current">{labels[0].artists}</strong> {copy.artists}</span>
                <span><strong className="font-bold text-current">{labels[0].releases}</strong> {copy.releases}</span>
              </div>
            </div>
          </Link>

          {/* Grid */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {labels.slice(1).map((label) => (
              <Link
                key={label.id}
                href={`/labels/${label.slug}`}
                className={`group flex flex-col items-start gap-4 rounded-[1.75rem] border p-5 transition sm:flex-row sm:items-center ${isDark ? "border-white/10 bg-zinc-950/85 hover:border-white/20" : "border-stone-200 bg-white hover:border-stone-400"}`}
              >
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl">
                  <Image src={label.avatar} alt={label.name} fill className="object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p className="truncate text-sm font-bold transition group-hover:opacity-80">{label.name}</p>
                    {label.verified && <VerifiedIcon />}
                  </div>
                  <p className={`truncate text-xs ${mutedSm}`}>{label.location}</p>
                  <p className={`mt-1.5 text-xs ${muted}`}>{label.artists} {copy.artists} · {label.releases} {copy.releases}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <FooterSection />
    </main>
  );
}
