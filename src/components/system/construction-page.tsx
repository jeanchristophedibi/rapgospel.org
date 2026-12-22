"use client";

import Link from "next/link";
import { useState } from "react";
import { LpFooter } from "@/components/landing/lp-footer";
import { NavbarSection } from "@/components/sections/navbar-section";
import { AppLoader } from "@/components/ui/app-loader";
import { usePreferences } from "@/components/ui/preferences-provider";
import "@/components/landing/landing.css";

type ConstructionPageProps = {
  title?: string;
  description?: string;
  primaryHref?: string;
  primaryLabel?: string;
  secondaryHref?: string;
  secondaryLabel?: string;
  onSecondaryClick?: () => void;
};

/** A page that cannot show its content right now (the API did not answer): same layout as the 404 page, a ticket that says "pause".
 *  The second action is the one that helps (reload, or another section): it is the lime button. */
export function ConstructionPage({ title, description, primaryHref = "/", primaryLabel, secondaryHref = "/tracks", secondaryLabel, onSecondaryClick }: ConstructionPageProps) {
  const { locale } = usePreferences();
  const [isReloading, setIsReloading] = useState(false);
  const c = locale === "fr"
    ? { kick: "Petite pause", title: title ?? "On revient dans un instant.", lead: description ?? "Cette page n’arrive pas à se charger pour le moment. Réessaie dans quelques secondes.",
        primary: primaryLabel ?? "Retour à l’accueil", secondary: secondaryLabel ?? "Écouter les titres", note: "On revient vite" }
    : { kick: "Short break", title: title ?? "We’ll be right back.", lead: description ?? "This page cannot load right now. Try again in a few seconds.",
        primary: primaryLabel ?? "Back home", secondary: secondaryLabel ?? "Play tracks", note: "Back soon" };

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
                {onSecondaryClick ? (
                  <button type="button" className="pill pill-lime" disabled={isReloading} onClick={() => { setIsReloading(true); window.setTimeout(onSecondaryClick, 320); }}>{c.secondary}</button>
                ) : (
                  <Link className="pill pill-lime" href={secondaryHref}>{c.secondary}</Link>
                )}
                <Link className="pill pill-out" href={primaryHref}>{c.primary}</Link>
              </div>
            </div>
            <div className="ticket-card" aria-hidden="true">
              <span className="n word">Pause</span>
              <span className="mono note"><i />{c.note}</span>
            </div>
          </div>
        </main>
        <LpFooter />
      </div>
      {isReloading ? <AppLoader /> : null}
    </>
  );
}
