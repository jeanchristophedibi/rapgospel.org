import Link from "next/link";
import type { Locale } from "@/lib/preferences";
import type { Sortie, Titre } from "./donnees";
import { de } from "@/lib/artist-name";
import { WEB_APP as APP } from "@/lib/site";
import { Disque, Photo } from "./images";
import { Ligne } from "./ligne";
import { Echo, Mots } from "./mots";
import { Logo } from "./plateformes";
import { jour, minutes, type T } from "./texte";

/** La fiche d'un titre : qui, quand, sur quel projet, où l'écouter, puis le mot de l'artiste et d'autres titres. */
export function FicheTitre({ x, mot, youtube, spotify, sortie, piste, suite, t, locale }: { x: Titre; mot: string; youtube: string; spotify: string; sortie?: Sortie; piste?: [number, number]; suite: Titre[]; t: T; locale: Locale }) {
  const long = Math.max(...x.titre.split(" ").map((w) => w.length)) > 9 || x.titre.length > 16;
  return (
    <>
      <section className="band nuit">
        <Echo mot={x.nom} />
        <p className="fil"><Link href="/tracks">{t("Titres")}</Link>, <Link href={`/artists/${x.artiste}`}>{x.nom}</Link></p>
        <div className="ft">
          <div className="vin"><Disque src={x.photo} nom={x.nom} /><div className="av"><Photo src={x.photo} nom={x.nom} sizes="(max-width: 760px) 80vw, 450px" /></div></div>
          <div>
            <h1 style={{ fontSize: `clamp(28px,${long ? "4vw,50px" : "6vw,80px"})` }}><Mots texte={x.titre} /></h1>
            <p style={{ fontSize: 20, marginTop: 14 }}>
              <Link href={`/artists/${x.artiste}`}>{x.nom}</Link>
              {x.invites.length ? <> {t("avec")} {x.invites.map((g, i) => <span key={g.nom}>{i ? ", " : ""}{g.id ? <Link href={`/artists/${g.id}`}>{g.nom}</Link> : g.nom}</span>)}</> : null}
            </p>
            <dl style={{ margin: "26px 0" }}>
              {x.date ? <div><dt>{t("Sortie")}</dt><dd>{jour(locale, x.date)}</dd></div> : null}
              {x.secondes ? <div><dt>{t("Durée")}</dt><dd>{minutes(x.secondes)}</dd></div> : null}
              <div><dt>{t("Projet")}</dt><dd>{sortie ? <><Link href={`/releases/${sortie.slug}`}>{sortie.titre}</Link>{piste ? t(`, piste ${piste[0]} sur ${piste[1]}`) : ""}</> : x.sortie || "Single"}</dd></div>
            </dl>
            <p className="doux" style={{ fontSize: 14, marginBottom: 10 }}>{t("Où l'écouter")}</p>
            <div className="liens">
              <a className="btn p" href={`${APP}/titre/${x.slug}`}>Rap Gospel</a>
              {youtube ? <a className="btn" href={youtube}><Logo de="youtube" />YouTube</a> : null}
              {spotify ? <a className="btn" href={spotify}><Logo de="spotify" />Spotify</a> : null}
            </div>
          </div>
        </div>
      </section>
      {mot ? (
        <section className="band clair">
          <h2 style={{ fontSize: 22, marginBottom: 20 }}>{t("Pourquoi ce titre")}</h2>
          <p style={{ fontSize: "clamp(23px,3.2vw,40px)", lineHeight: 1.3, fontWeight: 600, maxWidth: "30ch" }}>«&nbsp;{mot.replace(/\.$/, "")}&nbsp;»</p>
          <p className="doux" style={{ marginTop: 20 }}>{x.nom}</p>
        </section>
      ) : null}
      <section className="band">
        <div className="t"><h2>{sortie ? t(`Le reste de ${sortie.titre}`) : t(`D'autres titres ${de(x.nom)}`)}</h2></div>
        {suite.length ? suite.map((y) => <Ligne key={y.slug} x={y} t={t} locale={locale} seul />) : <p className="doux">{t("C'est son seul titre répertorié pour l'instant.")}</p>}
      </section>
    </>
  );
}
