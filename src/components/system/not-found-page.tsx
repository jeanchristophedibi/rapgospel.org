"use client";

import Link from "next/link";
import { NavbarSection } from "@/components/sections/navbar-section";
import { LpFooter } from "@/components/landing/lp-footer";
import { usePreferences } from "@/components/ui/preferences-provider";
import "@/components/landing/landing.css";

export function NotFoundPage() {
  const { locale } = usePreferences();
  const c = locale === "fr"
    ? { kick: "Erreur 404", title: "Page introuvable.", lead: "Le lien est peut-être erroné, ou la page n'existe plus. Reprends depuis un titre, un artiste ou une recherche.", home: "Retour à l'accueil", tracks: "Écouter les titres", search: "Rechercher" }
    : { kick: "Error 404", title: "Page not found.", lead: "The link may be wrong, or the page no longer exists. Pick up from a track, an artist or a search.", home: "Back home", tracks: "Play tracks", search: "Search" };

  return (
    <>
      <NavbarSection />
      <div className="lp">
        <main>
          <div className="wrap nf">
            <div>
              <span className="kick mono lime">{c.kick}</span>
              <h1 className="disp">{c.title}</h1>
              <p className="lead">{c.lead}</p>
              <div className="cta">
                <Link className="pill pill-lime" href="/">{c.home}</Link>
                <Link className="pill pill-out" href="/tracks">{c.tracks}</Link>
                <Link className="pill pill-out" href="/search">{c.search}</Link>
              </div>
            </div>
            <div className="ticket-card" aria-hidden="true"><span className="n">404</span></div>
          </div>
        </main>
        <LpFooter />
      </div>
    </>
  );
}
