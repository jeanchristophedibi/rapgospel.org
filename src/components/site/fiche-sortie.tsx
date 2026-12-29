import Link from "next/link";
import type { Locale } from "@/lib/preferences";
import { CarteSortie } from "./fiche-artiste";
import type { Sortie, Titre } from "./donnees";
import { WEB_APP as APP } from "@/lib/site";
import { Photo } from "./images";
import { Echo, Mots } from "./mots";
import { duree, jour, minutes, type T } from "./texte";

export const genre = (s: Sortie, t: T) => t(s.genre === "ep" ? "EP" : s.genre === "single" ? "Single" : "Album");

/** Les pistes d'un disque, numérotées. */
export function Pistes({ titres, t }: { titres: Titre[]; t: T }) {
  return (
    <ol>
      {titres.map((x, i) => (
        <li key={x.slug}>
          <Link href={`/tracks/${x.slug}`}><span className="g">{i + 1}</span><span><b>{x.titre}</b>{x.invites.length ? <> <small>{t("avec")} {x.invites.map((g) => g.nom).join(", ")}</small></> : null}</span><time>{x.secondes ? minutes(x.secondes) : ""}</time></Link>
        </li>
      ))}
    </ol>
  );
}

/** La fiche d'un album ou d'un EP. */
export function FicheSortie({ s, titres, autres, t, locale }: { s: Sortie; titres: Titre[]; autres: Sortie[]; t: T; locale: Locale }) {
  const invites = [...new Set(titres.flatMap((x) => x.invites.map((g) => g.nom)))], total = titres.reduce((n, x) => n + x.secondes, 0);
  return (
    <>
      <section className="band nuit">
        <Echo mot={s.titre} />
        <p className="fil"><Link href="/albums">{t("Albums et EP")}</Link>, <Link href={`/artists/${s.artiste}`}>{s.nom}</Link></p>
        <div className="ft">
          <div className="vin"><span className="disc"><Photo src={s.photo} nom={s.nom} /></span><div className="av"><Photo src={s.photo} nom={s.nom} sizes="(max-width: 760px) 80vw, 450px" /></div></div>
          <div>
            <h1 style={{ fontSize: `clamp(30px,${s.titre.length > 12 ? "4.6vw,58px" : "6vw,80px"})` }}><Mots texte={s.titre} /></h1>
            <dl style={{ margin: "26px 0" }}>
              <div><dt>{t("Artiste")}</dt><dd><Link href={`/artists/${s.artiste}`}>{s.nom}</Link></dd></div>
              <div><dt>{t("Format")}</dt><dd>{genre(s, t)}, {t(`${titres.length} titre${titres.length > 1 ? "s" : ""}`)}{total ? `, ${duree(total)}` : ""}</dd></div>
              {s.date ? <div><dt>{t("Sortie")}</dt><dd>{jour(locale, s.date)}</dd></div> : null}
              {invites.length ? <div><dt>{t("Invités")}</dt><dd>{invites.join(", ")}</dd></div> : null}
            </dl>
            <a className="btn p" href={`${APP}/sorties/${s.slug}`}>{t("Écouter dans l'app")}</a>
          </div>
        </div>
      </section>
      <section className="band">
        <h2 style={{ marginBottom: 18 }}>{t(`Les ${titres.length} titres`)}</h2>
        <div className="album" style={{ background: "none", padding: 0 }}><Pistes titres={titres} t={t} /></div>
      </section>
      {autres.length ? (
        <section className="band clair">
          <h2 style={{ marginBottom: 14 }}>{t("Les autres projets")}</h2>
          {autres.map((o) => <CarteSortie key={o.slug} s={o} t={t} locale={locale} />)}
        </section>
      ) : null}
    </>
  );
}
