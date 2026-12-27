import Link from "next/link";
import type { Locale } from "@/lib/preferences";
import { chiffres, type Artiste, type Titre } from "./donnees";
import { Photo } from "./images";
import { Ligne } from "./ligne";
import { Tete } from "./tete";
import { duree, jour, type T } from "./texte";

const MOIS = { fr: ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"], en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"] };
const grand = (s: string) => s[0].toUpperCase() + s.slice(1);

/** La scène en chiffres : tout est calculé sur les titres lus dans le catalogue, au jour de la visite. */
export function PageScene({ titres, artistes, t, locale }: { titres: Titre[]; artistes: Artiste[]; t: T; locale: Locale }) {
  const c = chiffres(titres, artistes);
  const parArtiste = artistes.map((a) => ({ a, n: titres.filter((x) => x.artiste === a.id).length })).filter((x) => x.n).sort((x, y) => y.n - x.n).slice(0, 20);
  const maxA = Math.max(1, ...parArtiste.map((x) => x.n)), maxAn = Math.max(1, ...c.parAn.map(([, n]) => n));
  const an = c.parAn[0]?.[0] ?? "";
  const mois = Array.from({ length: 12 }, (_, i) => titres.filter((x) => x.date.startsWith(`${an}-${String(i + 1).padStart(2, "0")}`)).length);
  const maxM = Math.max(1, ...mois), fort = mois.indexOf(maxM);
  const ou: [string, number][] = [["Sur Spotify", titres.filter((x) => x.spotify).length], ["Sur YouTube", titres.filter((x) => x.youtube).length], ["En entier sur Rap Gospel", titres.filter((x) => x.entier).length]];
  const duos = titres.filter((x) => x.invites.length);
  const invites = new Set(duos.flatMap((x) => x.invites.map((g) => g.nom)));
  const photos = Object.fromEntries(artistes.map((a) => [a.id, a.photo]));
  const longs = titres.filter((x) => x.secondes).sort((a, b) => b.secondes - a.secondes);
  const sansDate = titres.filter((x) => !x.date).length;
  return (
    <>
      <Tete titre={t("La scène en chiffres")} echo={t("Scène")} phrase={`${t("Ce que disent les titres répertoriés, au")} ${jour(locale, new Date().toISOString().slice(0, 10))}.`}>
        <div className="faits">
          <div><b>{c.titres}</b>{t("titres répertoriés")}</div>
          <div><b>{c.artistes}</b>{t("artistes et groupes")}</div>
          <div><b>{c.avecInvite}</b>{t("titres avec un invité")}</div>
          <div><b className="d">{duree(c.secondes)}</b>{t("de musique, durées connues")}</div>
        </div>
      </Tete>
      <section className="band deux">
        <div>
          <h2 style={{ marginBottom: 26 }}>{t("Titres par artiste")}</h2>
          {parArtiste.map(({ a, n }, i) => (
            <Link key={a.id} href={`/artists/${a.id}`} className={i ? "an" : "an max"} style={{ gridTemplateColumns: "128px 1fr 34px", textDecoration: "none" }}><span>{a.nom}</span><i style={{ width: `${(n / maxA) * 100}%` }} /><span>{n}</span></Link>
          ))}
        </div>
        <div>
          <h2 style={{ marginBottom: 26 }}>{t("Sorties par année")}</h2>
          {c.parAn.map(([a, n]) => <div key={a} className={n === maxAn ? "an max" : "an"}><span>{a}</span><i style={{ width: `${(n / maxAn) * 100}%` }} /><span>{n}</span></div>)}
          {sansDate ? <p className="doux" style={{ fontSize: 15, marginTop: 18 }}>{t(`${sansDate} titre${sansDate > 1 ? "s" : ""} sans date connue.`)}</p> : null}
        </div>
      </section>
      <section className="band clair deux">
        <div>
          <h2 style={{ marginBottom: 10 }}>{an}{t(", mois par mois")}</h2>
          <p className="doux" style={{ marginBottom: 30 }}>{grand(MOIS[locale][fort])} {t("est le mois le plus chargé, avec")} {t(`${maxM} titre${maxM > 1 ? "s" : ""}`)}.</p>
          <div className="mois">
            {mois.map((n, i) => <div key={i} className={n === maxM ? "max" : ""}><span>{n || ""}</span><i style={{ flex: `0 0 calc((100% - 54px)*${n / maxM})` }} /><abbr title={MOIS[locale][i]}>{MOIS[locale][i][0].toUpperCase()}</abbr></div>)}
          </div>
        </div>
        <div>
          <h2 style={{ marginBottom: 26 }}>{t("Où ils s'écoutent")}</h2>
          {ou.map(([k, n], i) => <div key={k} className={i ? "an" : "an max"} style={{ gridTemplateColumns: "minmax(110px,190px) 1fr 34px" }}><span>{t(k)}</span><i style={{ width: `${(n / Math.max(1, titres.length)) * 100}%` }} /><span>{n}</span></div>)}
          <p className="doux" style={{ fontSize: 15, marginTop: 18 }}>{t("Un même titre peut être sur les deux. Dans l'app, tout se lit au même endroit.")}</p>
        </div>
      </section>
      {duos.length ? (
        <section className="band">
          <div className="t"><h2>{t("Qui chante avec qui")}</h2><p className="doux">{t(`${duos.length} titres, ${invites.size} invités.`)}</p></div>
          <div className="deux" style={{ gap: "0 60px" }}>
            {duos.slice(0, 40).flatMap((x) => x.invites.map((g) => (
              <Link key={x.slug + g.nom} className="duo" href={`/tracks/${x.slug}`}>
                <div><Photo src={x.photo} nom={x.nom} /><b>{x.nom}</b></div>
                <em>{x.titre}</em>
                <div><b>{g.nom}</b><Photo src={photos[g.id]} nom={g.nom} /></div>
              </Link>
            )))}
          </div>
        </section>
      ) : null}
      {longs.length > 1 ? (
        <section className="band clair deux">
          <div><h2 style={{ marginBottom: 18 }}>{t("Les plus longs")}</h2>{longs.slice(0, 4).map((x) => <Ligne key={x.slug} x={x} t={t} locale={locale} />)}</div>
          <div><h2 style={{ marginBottom: 18 }}>{t("Les plus courts")}</h2>{longs.slice(-4).reverse().map((x) => <Ligne key={x.slug} x={x} t={t} locale={locale} />)}</div>
        </section>
      ) : null}
    </>
  );
}
