"use client";

import Link from "next/link";
import { useState } from "react";
import type { Locale } from "@/lib/preferences";
import type { Sortie, Titre } from "./donnees";
import { Pistes, genre } from "./fiche-sortie";
import { Disque } from "./images";
import { Tete } from "./tete";
import { duree, jour, traducteur } from "./texte";

const simple = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** La page des albums et EP : chaque projet avec la liste de ses titres, et une recherche dans l'en-tête. */
export function PageAlbums({ projets, seuls, locale }: { projets: { s: Sortie; titres: Titre[] }[]; seuls: number; locale: Locale }) {
  const t = traducteur(locale);
  const [q, setQ] = useState("");
  const m = simple(q.trim());
  const vus = projets.filter(({ s, titres }) => !m || simple(`${s.titre} ${s.nom} ${titres.map((x) => `${x.titre} ${x.invites.map((g) => g.nom).join(" ")}`).join(" ")}`).includes(m));
  const dedans = projets.reduce((n, p) => n + p.titres.length, 0);
  return (
    <>
      <Tete titre={t("Albums et EP")} echo={t("Albums")} phrase={t(`${projets.length} projets, ${dedans} titres. Les ${seuls} autres titres sont sortis seuls.`)}>
        <div className="filtres seul"><input type="search" placeholder={t("Chercher un album, un EP, un artiste ou un titre")} aria-label={t("Chercher un album ou un EP")} value={q} onChange={(e) => setQ(e.target.value)} /></div>
      </Tete>
      <section className="band">
        <div className="albums">
          {vus.map(({ s, titres }) => (
            <article key={s.slug} className="album">
              <Link className="alh" href={`/releases/${s.slug}`}>
                <Disque src={s.photo} nom={s.nom} />
                <span><small>{genre(s, t)}{s.date ? `, ${jour(locale, s.date)}` : ""}</small><h2>{s.titre}</h2><small>{s.nom}{titres.some((x) => x.secondes) ? `, ${duree(titres.reduce((n, x) => n + x.secondes, 0))}` : ""}</small></span>
              </Link>
              <Pistes titres={titres} t={t} />
            </article>
          ))}
        </div>
        {!vus.length ? <p id="rien" role="status">{t("Rien à ce nom. Essaie un titre, un artiste ou un autre nom de projet.")}</p> : null}
      </section>
      <section className="band clair deux">
        <div><h2>{t("Et les singles")}</h2><p className="doux" style={{ marginTop: 14, fontSize: 18 }}>{t("La plupart des titres sortent seuls, un par un. Tu les retrouves tous, année par année.")}</p></div>
        <div><Link className="btn p" href="/tracks">{t("Voir tous les titres")}</Link></div>
      </section>
    </>
  );
}
