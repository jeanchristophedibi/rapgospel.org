"use client";

import Link from "next/link";
import { NavbarSection } from "@/components/sections/navbar-section";
import { LpFooter } from "@/components/landing/lp-footer";
import { usePreferences } from "@/components/ui/preferences-provider";
import { WEB_APP } from "@/lib/site";
import "@/components/landing/landing.css";

const FR = {
  kick: "À propos",
  title: "La musique comme ministère.",
  lead: "rapgospel.org est une plateforme indépendante pensée pour les artistes et les communautés rap gospel. Nous fournissons les outils pour publier, partager et créer du lien sans compromettre la foi ni la liberté artistique.",
  start: "Commencer",
  explore: "Explorer la musique",
  mission: "Notre mission",
  missionTitle: "Une infrastructure pour les artistes indépendants de rap gospel.",
  missionBody: "Nous construisons des outils simples et puissants pour que les artistes chrétiens puissent se concentrer sur leur musique : publication de morceaux, smart links et connexion directe avec la communauté.",
  values: "Nos valeurs",
  list: [
    ["L'indépendance d'abord", "Nous construisons des outils qui permettent aux artistes de posséder leurs œuvres et de les diffuser directement, sans label ni intermédiaire."],
    ["La communauté avant l'algorithme", "La curation vient de personnes qui écoutent vraiment, pas de métriques d'engagement. La découverte repose sur la recommandation d'artistes et un regard éditorial."],
    ["Foi et créativité ensemble", "Le rap gospel se situe à la rencontre de la conviction et de l'exigence artistique. Nous célébrons les artistes qui utilisent la musique comme ministère sans sacrifier leur niveau d'exécution."],
    ["Durable et transparent", "Les artistes gardent la propriété de leurs œuvres et de leurs liens. Nous restons clairs sur ce que nous construisons et sur notre ambition de bâtir un écosystème équitable."],
  ],
  join: "Rejoindre la communauté",
  joinSub: "Crée un compte gratuit et commence à partager ta musique.",
  create: "Créer un compte",
};
const EN = {
  kick: "About",
  title: "Music as ministry.",
  lead: "rapgospel.org is an independent platform built for rap gospel artists and communities. We provide the tools to publish, share, and connect without compromising faith or artistic freedom.",
  start: "Get started",
  explore: "Explore music",
  mission: "Our mission",
  missionTitle: "Infrastructure for independent rap gospel artists.",
  missionBody: "We build simple, powerful tools so Christian artists can focus on their music: track publishing, smart links, and direct connection with the community.",
  values: "Our values",
  list: [
    ["Independence first", "We build tools that let artists own their work and share it directly without requiring a label or intermediary."],
    ["Community over algorithm", "Curation comes from people who listen, not from engagement metrics. Discovery is driven by artist recommendation and editorial taste."],
    ["Faith and creativity together", "Rap gospel sits at the intersection of conviction and craft. We celebrate artists who use music as ministry without sacrificing artistry."],
    ["Sustainable and transparent", "Artists keep ownership of their work and their links. We are transparent about what we build and committed to a fair ecosystem."],
  ],
  join: "Join the community",
  joinSub: "Create a free account and start sharing your music.",
  create: "Create account",
};

export function AboutPage() {
  const { locale } = usePreferences();
  const c = locale === "fr" ? FR : EN;

  return (
    <>
      <NavbarSection />
      <div className="lp">
        <main>
          <section className="sub">
            <span className="echo" aria-hidden="true">Gospel</span>
            <div className="wrap">
              <span className="kick mono">{c.kick}</span>
              <h1 className="disp">{c.title}</h1>
              <p className="lead">{c.lead}</p>
              <div className="cta">
                <a className="pill pill-lime" href={`${WEB_APP}/inscription`} target="_blank" rel="noopener">{c.start}</a>
                <Link className="pill pill-out" href="/tracks" data-app="/titres">{c.explore}</Link>
              </div>
            </div>
          </section>

          <section className="sec">
            <div className="wrap">
              <p className="mono lime">{c.mission}</p>
              <h2 className="disp" style={{ marginTop: 16, maxWidth: "18ch", fontSize: "clamp(30px, 5.2vw, 64px)" }}>{c.missionTitle}</h2>
              <p style={{ marginTop: 24, maxWidth: "52ch", color: "var(--mute)", fontSize: 18 }}>{c.missionBody}</p>
            </div>
          </section>

          <section className="sec">
            <div className="wrap">
              <p className="mono lime">{c.values}</p>
              <ul className="pl">
                {c.list.map(([title, body]) => (
                  <li key={title}><b>{title}</b><span>{body}</span></li>
                ))}
              </ul>
            </div>
          </section>

          <section className="sec end">
            <div className="wrap">
              <h2 className="disp" style={{ fontSize: "clamp(34px, 7vw, 96px)" }}>{c.join}</h2>
              <p className="url">{c.joinSub}</p>
              <div className="cta"><a className="pill pill-lime" href={`${WEB_APP}/inscription`} target="_blank" rel="noopener">{c.create}</a></div>
            </div>
          </section>
        </main>
        <LpFooter />
      </div>
    </>
  );
}
