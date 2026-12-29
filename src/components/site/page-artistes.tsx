"use client";

import Link from "next/link";
import { useState } from "react";
import type { Locale } from "@/lib/preferences";
import type { Artiste } from "./donnees";
import { Disque, Photo } from "./images";
import { Tete } from "./tete";
import { traducteur } from "./texte";

const simple = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
export type Invite = { nom: string; slug: string; sur: string };

/** La page des artistes : la recherche dans l'en-tête, les portraits, puis les invités qui n'ont pas encore de page. */
export function PageArtistes({ artistes, invites, locale }: { artistes: Artiste[]; invites: Invite[]; locale: Locale }) {
  const t = traducteur(locale);
  const [q, setQ] = useState("");
  const m = simple(q.trim());
  const vus = artistes.filter((a) => !m || simple(`${a.nom} ${a.ville}`).includes(m));
  const autres = invites.filter((g) => !m || simple(`${g.nom} ${g.sur}`).includes(m));
  const ville = artistes.filter((a) => a.ville === "Abidjan").length;
  return (
    <>
      <Tete titre={t("Les artistes")} echo={t("Artistes")} phrase={t(`${artistes.length} artistes et groupes, ${ville} d'entre eux à Abidjan.`)}>
        <div className="filtres seul"><input type="search" placeholder={t("Chercher un artiste, une ville ou un invité")} aria-label={t("Chercher un artiste")} value={q} onChange={(e) => setQ(e.target.value)} /></div>
      </Tete>
      <section className="band">
        <ul className="faces">
          {vus.map((a) => (
            <li key={a.id}>
              <Link className="face" href={`/artists/${a.id}`}><div><Photo src={a.photo} nom={a.nom} sizes="(max-width: 520px) 60vw, 370px" /></div><h3>{a.nom}</h3><p>{a.ville ? `${a.ville}, ` : ""}{t(`${a.titres} titre${a.titres > 1 ? "s" : ""}`)}</p></Link>
            </li>
          ))}
        </ul>
        {!vus.length ? <p id="rien" role="status">{t("Rien à ce nom. Essaie un autre nom ou une ville.")}</p> : null}
      </section>
      {autres.length ? (
        <section className="band clair">
          <div className="t"><h2>{t("Leurs invités")}</h2><p className="doux">{t("Entendus sur leurs titres, sans page ici pour l'instant.")}</p></div>
          <div className="deux inv" style={{ gap: "0 60px" }}>
            {autres.map((g) => (
              <Link key={g.nom} className="l" style={{ gridTemplateColumns: "56px 1fr" }} href={`/tracks/${g.slug}`}><Disque nom={g.nom} /><span><b>{g.nom}</b><small>{t("Sur")} {g.sur}</small></span></Link>
            ))}
          </div>
        </section>
      ) : null}
    </>
  );
}
