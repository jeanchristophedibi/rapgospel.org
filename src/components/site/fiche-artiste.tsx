import Link from "next/link";
import type { CSSProperties } from "react";
import type { Locale } from "@/lib/preferences";
import type { Artiste, Lien, Sortie, Titre } from "./donnees";
import { WEB_APP as APP } from "@/lib/site";
import { Disque, Photo } from "./images";
import { Ligne } from "./ligne";
import { Echo, Mots } from "./mots";
import { Logo } from "./plateformes";
import { duree, jour, type T } from "./texte";

/** Une sortie en une ligne, avec son vinyle. */
export function CarteSortie({ s, t, locale }: { s: Sortie; t: T; locale: Locale }) {
  return (
    <Link className="pro" href={`/releases/${s.slug}`}>
      <Disque src={s.photo} nom={s.nom} />
      <span><p>{t(s.genre === "ep" ? "EP" : s.genre === "single" ? "Single" : "Album")}{s.date ? `, ${jour(locale, s.date)}` : ""}</p><h3>{s.titre}</h3><p>{s.nom}, {t(`${s.nombre} titre${s.nombre > 1 ? "s" : ""}`)}</p></span>
    </Link>
  );
}

/** La fiche d'un artiste : repères, ses mots, année par année, ses projets, tous ses titres, puis ceux où il est invité. */
export function FicheArtiste({ a, titres, sorties, invite, membres, liens, t, locale }: { a: Artiste; titres: Titre[]; sorties: Sortie[]; invite: Titre[]; membres: string[]; liens: Lien[]; t: T; locale: Locale }) {
  const dates = titres.filter((x) => x.date), invites = [...new Set(titres.flatMap((x) => x.invites.map((i) => i.nom)))];
  const hotes = [...new Map(invite.map((x) => [x.artiste, x.nom])).entries()];
  const total = titres.reduce((s, x) => s + x.secondes, 0), ses = membres.length ? "leurs" : "ses";
  const parAn: Record<string, number> = {};
  for (const x of dates) parAn[x.date.slice(0, 4)] = (parAn[x.date.slice(0, 4)] || 0) + 1;
  const ans = Object.entries(parAn).sort((x, y) => y[0].localeCompare(x[0])), max = Math.max(1, ...ans.map(([, n]) => n));
  const long = Math.max(...a.nom.split(" ").map((w) => w.length)) > 7;
  const bio = a.bio.split(/\n+/).map((p) => p.trim()).filter(Boolean);
  const projets = sorties.filter((s) => s.genre !== "single");
  return (
    <>
      <section className="band nuit">
        <Echo mot={a.nom} />
        <p className="fil"><Link href="/artists">{t("Artistes")}</Link></p>
        <div className="at">
          <div>
            <h1 style={{ fontSize: `clamp(${long ? "34px,6.2vw,84px" : "44px,8vw,112px"})` }}><Mots texte={a.nom} /></h1>
            <dl style={{ margin: "28px 0" }}>
              {a.ville ? <div><dt>{t("Ville")}</dt><dd>{a.ville}{a.pays ? `, ${a.pays}` : ""}</dd></div> : null}
              {membres.length ? <div><dt>{t("Membres")}</dt><dd>{membres.join(", ")}</dd></div> : null}
              <div><dt>{t("Répertoire")}</dt><dd>{t(`${titres.length} titre${titres.length > 1 ? "s" : ""}`)}{titres.length && titres.every((x) => x.secondes) ? `, ${duree(total)}` : ""}</dd></div>
              {dates.length > 1 ? <div><dt>{t("Premier titre")}</dt><dd>{dates.at(-1)!.titre}, {jour(locale, dates.at(-1)!.date)}</dd></div> : null}
              {dates.length ? <div><dt>{t("Dernier titre")}</dt><dd><Link href={`/tracks/${dates[0].slug}`}>{dates[0].titre}</Link>, {jour(locale, dates[0].date)}</dd></div> : null}
              {invites.length ? <div><dt>{t("A invité")}</dt><dd>{invites.join(", ")}</dd></div> : null}
              {hotes.length ? <div><dt>{t("Invité par")}</dt><dd>{hotes.map(([id, nom], i) => <span key={id}>{i ? ", " : ""}<Link href={`/artists/${id}`}>{nom}</Link></span>)}</dd></div> : null}
            </dl>
            <div className="liens">
              <a className="btn p" href={`${APP}/artistes/${a.id}`}>{t("Écouter dans l'app")}</a>
              {liens.map((l) => <a key={l.url} className="btn" href={l.url}><Logo de={l.plateforme} />{l.nom}</a>)}
            </div>
          </div>
          <div className="pb" style={{ "--o": "50% 22%" } as CSSProperties}><Photo src={a.photo} nom={a.nom} sizes="(max-width: 760px) 100vw, 600px" /></div>
        </div>
      </section>
      {bio.length ? (
        <section className="band clair deux">
          <h2>{t(membres.length ? "Avec leurs mots" : "Avec ses mots")}</h2>
          <div style={{ display: "grid", gap: 16, fontSize: 19, lineHeight: 1.55 }}>{bio.map((p, i) => <p key={i}>{p}</p>)}</div>
        </section>
      ) : null}
      <section className="band deux">
        <div>
          <h2 style={{ marginBottom: 26 }}>{t("Année par année")}</h2>
          {ans.length ? ans.map(([an, n]) => <div key={an} className={n === max ? "an max" : "an"}><span>{an}</span><i style={{ width: `${(n / max) * 100}%` }} /><span>{n}</span></div>) : <p className="doux">{t("Aucun de ses titres n'a encore de date.")}</p>}
        </div>
        <div>
          <h2 style={{ marginBottom: 14 }}>{t("Albums et EP")}</h2>
          {projets.length ? projets.map((s) => <CarteSortie key={s.slug} s={s} t={t} locale={locale} />) : <p className="doux" style={{ fontSize: 17 }}>{t(`Pas encore d'album ni d'EP : tous ${ses} titres sont sortis seuls.`)}</p>}
        </div>
      </section>
      <section className="band clair">
        <h2 style={{ marginBottom: 18 }}>{t(`Tous ${ses} titres`)}</h2>
        {titres.map((x) => <Ligne key={x.slug} x={x} t={t} locale={locale} seul />)}
      </section>
      {invite.length ? (
        <section className="band">
          <h2 style={{ marginBottom: 18 }}>{t("On l'entend aussi sur")}</h2>
          {invite.map((x) => <Ligne key={x.slug} x={x} t={t} locale={locale} />)}
        </section>
      ) : null}
    </>
  );
}
