import Link from "next/link";
import type { CSSProperties } from "react";
import { chiffres, type Artiste, type Titre } from "./donnees";
import { EcranCaler, EcranLien, EcranSuite } from "./ecrans";
import { Faits } from "./faits";
import { Histoires } from "./histoires";
import { Bonhomme, Photo } from "./images";
import { Echo, Mots } from "./mots";
import { Recherche, type AChercher } from "./recherche";
import { jour, minutes, type T } from "./texte";
import { de, longestWord } from "@/lib/artist-name";
import { lightPhoto } from "@/lib/image-hosts";
import type { Locale } from "@/lib/preferences";

/** Cadrage des portraits du mur, artiste par artiste (le visage reste dans la bande en biais). */
const CADRE: Record<string, string> = { othaka: "62% 45%", "divine-troupe": "50% 40%" };
/** Les histoires de l'accueil : un titre de notre main, puis les mots de l'artiste, tels qu'il les a écrits. */
const HISTOIRES: [string, string, string, string][] = [
  ["doxa-music", "50% 8%", "Une jeunesse qui assume sa foi", "La voix du Saint-Esprit m'a emmené à faire de la musique gospel. J'ambitionne de toucher les cœurs et d'impacter les générations."],
  ["yann-faith-s", "50% 12%", "Son talent au service de Dieu", "À travers mes textes et mes mélodies, ma mission est de glorifier Jésus-Christ, partager ma foi et toucher les cœurs."],
  ["divine-troupe", "50% 0%", "Trois rappeurs de Koumassi", "On a grandi dans la foi et on a décidé d'utiliser notre talent pour mettre en avant notre foi."],
];
const v = (o: Record<string, string | number>) => o as CSSProperties;

export function Accueil({ titres, artistes, melange, projets, t, locale }: { titres: Titre[]; artistes: Artiste[]; melange: Artiste[]; projets: number; t: T; locale: Locale }) {
  const c = chiffres(titres, artistes);
  const parId = Object.fromEntries(artistes.map((a) => [a.id, a]));
  const mur = melange.length ? melange : artistes.filter((a) => a.photo).slice(0, 8); // sans réponse au mélange, les plus récents
  const duos = titres.filter((x) => x.invites.length).slice(0, 5);
  const max = Math.max(1, ...c.parAn.map(([, n]) => n));
  const histoires = HISTOIRES.filter(([id]) => parId[id]?.photo);
  const fonds: AChercher[] = [
    ...artistes.map((a) => ({ href: `/artists/${a.id}`, titre: a.nom, sous: `${t("Artiste")}${a.ville ? `, ${a.ville}` : ""}`, photo: a.photo, nom: a.nom, cle: `${a.nom} ${a.ville}` })),
    ...titres.map((x) => ({ href: `/tracks/${x.slug}`, titre: x.titre, sous: x.nom + (x.invites.length ? ` ${t("avec")} ${x.invites.map((i) => i.nom).join(", ")}` : ""), photo: x.photo, nom: x.nom, cle: `${x.titre} ${x.nom} ${x.invites.map((i) => i.nom).join(" ")}` })),
  ];
  return (
    <>
      <section className="band une nuit">
        <h1><Mots texte={t("Le rap qui porte la foi.")} marque /></h1>
        <div className="bas">
          <p>{t("Qui chante, avec qui, depuis quand, et pourquoi. Toute la scène rap gospel réunie ici. L'écoute, elle, se passe dans l'app.")}</p>
          <Recherche fonds={fonds} textes={{ nom: t("Chercher un titre, un artiste, un invité"), aide: t("Un titre, un artiste, un invité"), rien: t("Rien à ce nom. Essaie un titre, un artiste ou un invité.") }} />
        </div>
        <div className="scn">
          <div className="pin">
            <Faits c={c} projets={projets} t={t} />
            <div className="pc" aria-hidden="true">{(["pointe", "montre", "danse", "pouce"] as const).map((p) => <Bonhomme key={p} pose={p} />)}</div>
            <div className="mur">
              {mur.map((a, i) => (
                <Link key={a.id} href={`/artists/${a.id}`} style={v({ "--i": i })}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img {...lightPhoto(a.photo, "(max-width: 760px) 38vw, min(37vw, 500px)")} alt="" style={v({ "--o": CADRE[a.id] || "50% 30%" })} />
                  <span className={longestWord(a.nom) > 7 ? "g long" : "g"} style={v({ "--l": longestWord(a.nom) })}>{a.nom}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="band perso">
        <div className="pp">
          <div className="pt">
            <p className="g ta">{t("Ton rap gospel, tu l'écoutes où ?")}</p>
            <div className="tb">
              <h2>{t("Tout est ici.")}</h2>
              <p>{t("Les titres, les artistes, les paroles et les histoires, au même endroit.")}</p>
              <Link className="btn p" href="/tracks">{t("Voir les titres")}</Link>
            </div>
          </div>
          <div className="pf" aria-hidden="true">
            <div className="ga">
              <Bonhomme pose="perdu" />
              <span className="bu" style={v({ "--k": 0, right: "63%", top: "9%" })}>{t("Sur YouTube ?")}</span>
              <span className="bu" style={v({ "--k": 1, left: "66%", top: "19%" })}>{t("Dans un statut WhatsApp ?")}</span>
              <span className="bu" style={v({ "--k": 2, right: "66%", top: "50%" })}>{t("Un lien perdu dans une discussion ?")}</span>
            </div>
            <div className="gb">
              <Bonhomme pose="joie" />
              <span className="bu vert" style={{ left: "62%", top: "12%" }}>{t("Tout au même endroit")}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="band centre">
        <h2>{t("Une scène, trois portes")}</h2>
        <div className="portes">
          <article className="porte">
            <EcranSuite titres={titres} />
            <h3>{t("Écouter")}</h3>
            <p>{t("Titres, vidéos et extraits à la suite, paroles, playlists. Même quand le réseau coupe.")}</p>
            <Link href="/app">{t("Installer l'app")}</Link>
            <Link href="/fonctionnalites">{t("Ce qu'elle sait faire")}</Link>
          </article>
          <article className="porte">
            <EcranCaler t={t} />
            <h3>{t("Publier")}</h3>
            <p>{t("Tes titres, tes paroles calées, tes invités, et l'histoire derrière chaque son.")}</p>
            <Link href="/espace-artiste">{t("Ouvrir mon espace")}</Link>
            <Link href="/artists/recommend">{t("Proposer un artiste")}</Link>
          </article>
          <article className="porte">
            <EcranLien photo={mur[0]?.photo} nom={mur[0]?.nom ?? "Rap Gospel"} />
            <h3>{t("Faire connaître")}</h3>
            <p>{t("Un seul lien pour toutes les plateformes, un dossier de presse, des annonces aux abonnés.")}</p>
            <Link href="/fonctionnalites">{t("Voir les outils")}</Link>
            <Link href="/scene">{t("La scène en chiffres")}</Link>
          </article>
        </div>
      </section>

      <section className="band clair centre">
        <h2>{t("En ce moment")}</h2>
        <div className="cartes">
          {titres.slice(0, 6).map((x, i) => (
            <Link key={x.slug} className="act" href={`/tracks/${x.slug}`}>
              <div><Photo src={x.photo} nom={x.nom} sizes={i ? "(max-width: 900px) 50vw, 400px" : "(max-width: 560px) 100vw, (max-width: 900px) 50vw, 820px"} /></div>
              <div>
                <small>{x.sortie || "Single"}</small>
                <h3>{x.titre}</h3>
                <span>{x.nom}{x.invites.length ? ` ${t("avec")} ${x.invites.map((i) => i.nom).join(", ")}` : ""}</span>
                <small><span>{jour(locale, x.date)}</span><span>{x.secondes ? minutes(x.secondes) : ""}</span></small>
              </div>
            </Link>
          ))}
        </div>
        <p className="suite"><Link className="btn" href="/tracks">{t(`Les ${c.titres} titres`)}</Link></p>
      </section>

      {histoires.length ? (
        <section className="band centre lire">
          <h2>{t("Avec leurs mots")}</h2>
          <p>{t("Ils racontent pourquoi ils font cette musique.")}</p>
          <Histoires nom={t("Histoires d'artistes")} avant={t("Histoire précédente")} apres={t("Histoire suivante")}>
            {histoires.map(([id, cadre, titre, mots]) => (
              <article key={id} className="bloc" style={v({ "--f": "#ecebdd", "--c": "#14150f", "--o": cadre })}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img {...lightPhoto(parId[id].photo, "(max-width: 700px) 100vw, 620px")} alt={parId[id].nom} />
                <div>
                  <h3>{t(titre)}</h3>
                  <p><Mots k="lu" texte={`«\u00a0${mots}\u00a0»`} /></p>
                  <Link className="btn" href={`/artists/${id}`}>{t(`La page ${de(parId[id].nom)}`)}</Link>
                </div>
              </article>
            ))}
          </Histoires>
        </section>
      ) : null}

      <section className="band nuit centre">
        <Echo mot={t("Ensemble")} />
        <h2>{t("Ils avancent ensemble")}</h2>
        <p>{c.avecInvite ? t(`${c.avecInvite} titres sont chantés à plusieurs.`) : t("Les sorties, année par année.")}</p>
        <div className="deuxs">
          <div>
            {duos.flatMap((x) => x.invites.map((g) => (
              <Link key={x.slug + g.nom} className="duo" href={`/tracks/${x.slug}`}>
                <div><Photo src={x.photo} nom={x.nom} /><b>{x.nom}</b></div>
                <em>{x.titre}</em>
                <div><b>{g.nom}</b><Photo src={parId[g.id]?.photo} nom={g.nom} /></div>
              </Link>
            )))}
          </div>
          <div style={{ alignSelf: "center" }}>
            {c.parAn.map(([an, n]) => <div key={an} className={n === max ? "an max" : "an"}><span>{an}</span><i style={{ width: `${(n / max) * 100}%` }} /><span>{n}</span></div>)}
          </div>
        </div>
        <p className="suite"><Link className="btn" href="/scene">{t("Toute la scène en chiffres")}</Link></p>
      </section>

      <section className="band centre">
        <p className="g" style={{ fontSize: 22, color: "var(--doux)", margin: "0 0 22px" }}>{t("Verset du jour")}</p>
        <h2 style={{ maxWidth: "20ch" }}>{t("Un verset chaque jour")}</h2>
        <p className="suite"><Link className="btn" href="/verset">{t("Le révéler")}</Link></p>
      </section>
    </>
  );
}
