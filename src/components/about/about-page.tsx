"use client";

import Image from "next/image";
import Link from "next/link";
import { NavbarSection } from "@/components/sections/navbar-section";
import { FooterSection } from "@/components/sections/footer-section";
import { usePreferences } from "@/components/ui/preferences-provider";

export function AboutPage() {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";
  const logoSrc = isDark ? "/brand/mark-light.png" : "/brand/mark-dark.png";

  const card = isDark
    ? "rounded-[1.75rem] border border-white/10 bg-zinc-950/85 p-6 md:p-8"
    : "rounded-[1.75rem] border border-stone-200 bg-white p-6 md:p-8";

  const subLabel = isDark
    ? "text-xs uppercase tracking-[0.2em] text-zinc-500"
    : "text-xs uppercase tracking-[0.2em] text-stone-400";

  const muted = isDark ? "text-zinc-400" : "text-stone-500";

  const copy = locale === "fr"
    ? {
        about: "A propos",
        mission: "Notre mission",
        values: "Nos valeurs",
        join: "Rejoindre la communaute",
        joinSub: "Cree un compte gratuit et commence a partager ta musique.",
        heroTitle: "La musique comme ministere.",
        heroBody: "rapgospel.org est une plateforme independante pensee pour les artistes et les communautes rap gospel. Nous fournissons les outils pour publier, vendre et creer du lien sans compromettre la foi ni la liberte artistique.",
        getStarted: "Commencer",
        exploreMusic: "Explorer la musique",
        stats: [
          { value: "1,200+", label: "Artistes" },
          { value: "18,000+", label: "Titres" },
          { value: "340+", label: "Evenements" },
          { value: "60+", label: "Pays" },
        ],
        missionTitle: "Une infrastructure pour les artistes independants de rap gospel.",
        missionBody: "Nous construisons des outils simples et puissants pour que les artistes chretiens puissent se concentrer sur leur musique : publication de morceaux, gestion d'evenements, boutique en ligne et connexion directe avec la communaute.",
        valuesList: [
          {
            title: "L'independance d'abord",
            body: "Nous construisons des outils qui permettent aux artistes de posseder leurs oeuvres, fixer leurs prix et distribuer directement, sans label ni intermediaire.",
          },
          {
            title: "La communaute avant l'algorithme",
            body: "La curation vient de personnes qui ecoutent vraiment, pas de metriques d'engagement. La decouverte sur rapgospel.org repose sur la recommandation d'artistes et un regard editorial.",
          },
          {
            title: "Foi et creativite ensemble",
            body: "Le rap gospel se situe a la rencontre de la conviction et de l'exigence artistique. Nous celebrons les artistes qui utilisent la musique comme ministere sans sacrifier leur niveau d'execution.",
          },
          {
            title: "Durable et transparent",
            body: "Les artistes conservent la majeure partie des revenus issus de leurs ventes. Nous restons clairs sur notre structure de frais et sur notre ambition de construire un ecosysteme equitable.",
          },
        ],
        createAccount: "Creer un compte",
      }
    : {
        about: "About",
        mission: "Our mission",
        values: "Our values",
        join: "Join the community",
        joinSub: "Create a free account and start sharing your music.",
        heroTitle: "Music as ministry.",
        heroBody: "rapgospel.org is an independent platform built for rap gospel artists and communities. We provide the tools to publish, sell, and connect without compromising faith or artistic freedom.",
        getStarted: "Get started",
        exploreMusic: "Explore music",
        stats: [
          { value: "1,200+", label: "Artists" },
          { value: "18,000+", label: "Tracks" },
          { value: "340+", label: "Events" },
          { value: "60+", label: "Countries" },
        ],
        missionTitle: "Infrastructure for independent rap gospel artists.",
        missionBody: "We build simple, powerful tools so Christian artists can focus on their music: track publishing, event management, an online store, and direct connection with the community.",
        valuesList: [
          {
            title: "Independence first",
            body: "We build tools that let artists own their work, set their own prices, and distribute directly without requiring a label or intermediary.",
          },
          {
            title: "Community over algorithm",
            body: "Curation comes from people who listen, not from engagement metrics. Discovery on rapgospel.org is driven by artist recommendation and editorial taste.",
          },
          {
            title: "Faith and creativity together",
            body: "Rap gospel sits at the intersection of conviction and craft. We celebrate artists who use music as ministry without sacrificing artistry.",
          },
          {
            title: "Sustainable and transparent",
            body: "Artists keep the majority of revenue from their sales. We are transparent about our fee structure and committed to building a fair ecosystem.",
          },
        ],
        createAccount: "Create account",
      };

  return (
    <main className={isDark ? "min-h-screen bg-black text-white" : "min-h-screen bg-stone-100 text-stone-950"}>
      <NavbarSection />

      <section className="px-4 py-10 sm:px-8">
        <div className="mx-auto max-w-6xl space-y-6">

          {/* Hero */}
          <div className={`${card} relative overflow-hidden`}>
            <p className={subLabel}>{copy.about}</p>
            <div className="mt-6">
              <Image
                src={logoSrc}
                alt="rapgospel.org"
                width={640}
                height={192}
                className="h-24 w-auto sm:h-28 md:h-36 lg:h-40"
                priority
              />
            </div>
            <h1 className="mt-8 max-w-3xl text-4xl font-black leading-tight tracking-tight sm:text-5xl md:text-7xl">
              {copy.heroTitle}
            </h1>
            <p className={`mt-6 max-w-xl text-base leading-8 ${muted}`}>
              {copy.heroBody}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link
                href="/users/sign_up"
                className={isDark
                  ? "w-full rounded-xl bg-white px-5 py-3 text-center text-sm font-semibold text-black transition hover:bg-zinc-200 active:scale-95 sm:w-auto"
                  : "w-full rounded-xl bg-stone-950 px-5 py-3 text-center text-sm font-semibold text-white transition hover:bg-stone-800 active:scale-95 sm:w-auto"}
              >
                {copy.getStarted}
              </Link>
              <Link
                href="/tracks"
                className={isDark
                  ? "w-full rounded-xl border border-white/15 px-5 py-3 text-center text-sm font-semibold text-zinc-200 transition hover:border-white/30 hover:text-white active:scale-95 sm:w-auto"
                  : "w-full rounded-xl border border-stone-300 px-5 py-3 text-center text-sm font-semibold text-stone-700 transition hover:border-stone-500 hover:text-stone-950 active:scale-95 sm:w-auto"}
              >
                {copy.exploreMusic}
              </Link>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {copy.stats.map((s) => (
              <div key={s.label} className={isDark
                ? "rounded-[1.5rem] border border-white/10 bg-zinc-950/85 p-6 text-center"
                : "rounded-[1.5rem] border border-stone-200 bg-white p-6 text-center"}
              >
                <p className="text-4xl font-black tracking-tight">{s.value}</p>
                <p className={`mt-2 text-xs uppercase tracking-[0.18em] ${isDark ? "text-zinc-500" : "text-stone-400"}`}>{s.label}</p>
              </div>
            ))}
          </div>

          {/* Mission */}
          <div className={card}>
            <p className={subLabel}>{copy.mission}</p>
            <h2 className="mt-4 text-3xl font-black tracking-tight md:text-4xl">
              {copy.missionTitle}
            </h2>
            <p className={`mt-5 max-w-2xl text-sm leading-8 ${muted}`}>
              {copy.missionBody}
            </p>
          </div>

          {/* Values */}
          <div>
            <p className={`px-1 ${subLabel}`}>{copy.values}</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {copy.valuesList.map((v) => (
                <div key={v.title} className={isDark
                  ? "rounded-[1.5rem] border border-white/10 bg-zinc-950/85 p-6"
                  : "rounded-[1.5rem] border border-stone-200 bg-white p-6"}
                >
                  <h3 className="text-base font-bold">{v.title}</h3>
                  <p className={`mt-3 text-sm leading-7 ${muted}`}>{v.body}</p>
                </div>
              ))}
            </div>
          </div>

          {/* CTA */}
          <div className={`${card} flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:justify-between`}>
            <div>
              <h3 className="text-2xl font-black tracking-tight">{copy.join}</h3>
              <p className={`mt-2 text-sm ${muted}`}>{copy.joinSub}</p>
            </div>
            <Link
              href="/users/sign_up"
              className={isDark
                ? "w-full shrink-0 rounded-xl bg-white px-6 py-3 text-center text-sm font-semibold text-black transition hover:bg-zinc-200 active:scale-95 sm:w-auto"
                : "w-full shrink-0 rounded-xl bg-stone-950 px-6 py-3 text-center text-sm font-semibold text-white transition hover:bg-stone-800 active:scale-95 sm:w-auto"}
            >
              {copy.createAccount}
            </Link>
          </div>

        </div>
      </section>

      <FooterSection />
    </main>
  );
}
