"use client";

import { useEffect } from "react";
import "@/components/site/site.css";
import "@/components/site/site-plus.css";
import { usePreferences } from "@/components/ui/preferences-provider";

/** Une page qui casse : on le dit simplement, avec un bouton pour réessayer. Pas d'en-tête : il pourrait être la cause. */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const { locale } = usePreferences();
  useEffect(() => { console.error(error); }, [error]);
  const fr = locale !== "en";
  return (
    <div className="rg">
      <main>
        <section className="band nuit tete" style={{ minHeight: "100vh" }}>
          <h1>{fr ? "Cette page a un souci" : "This page has a problem"}</h1>
          <p>{fr ? "Ce n'est pas toi. Réessaie, ou reviens à l'accueil." : "It's not you. Try again, or go back to the home page."}</p>
          <div className="liens" style={{ marginTop: 28 }}>
            <button className="btn p" type="button" onClick={reset}>{fr ? "Réessayer" : "Try again"}</button>
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a className="btn" href="/">{fr ? "Retour à l'accueil" : "Back to the home page"}</a>
          </div>
        </section>
      </main>
    </div>
  );
}
