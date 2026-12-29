import Link from "next/link";
import type { Titre } from "./donnees";
import { EcranCarte, EcranReseau, EcranSuite } from "./ecrans";
import { WEB_APP as APP } from "@/lib/site";
import { Grille, Vitrine } from "./grille";
import { Tete } from "./tete";
import type { T } from "./texte";
import { Va } from "./va";

/** Le fichier d'installation Android (le même que sur l'ancienne page /app). */
const ANDROID = "https://github.com/jeanchristophedibi/rapgospel.org/releases/download/app-0.2.2/rapgospel-0.2.2.apk";
const TIKTOK = "https://www.tiktok.com/@rapgospel.org";

/** L'app : ce qu'elle fait, puis comment l'installer. Le téléphone du visiteur passe en premier. */
export function PageApp({ titres, iphone, t }: { titres: Titre[]; iphone: boolean; t: T }) {
  const android = (
    <div key="a">
      <h2>{t("Sur Android")}</h2>
      <ol className="pas"><li>{t("Télécharge le fichier, puis ouvre-le.")}</li><li>{t("Si ton téléphone le demande, autorise l'installation depuis ton navigateur.")}</li><li>{t("Touche « Installer ».")}</li></ol>
      <p className="doux">{t("Android 7 ou plus récent, 52 Mo. Sans passer par le Play Store.")}</p>
      <p style={{ marginTop: 20 }}><a className="btn p" href={ANDROID}>{t("Télécharger pour Android")}</a></p>
    </div>
  );
  const apple = (
    <div key="i">
      <h2>{t("Sur iPhone et iPad")}</h2>
      <ol className="pas"><li>{t("Ouvre app.rapgospel.org dans Safari.")}</li><li>{t("Touche le bouton Partager. S'il n'est pas visible, touche d'abord « ••• ».")}</li><li>{t("Choisis « Sur l'écran d'accueil », puis « Ajouter ».")}</li></ol>
      <p className="doux">{t("Sans passer par l'App Store.")}</p>
      <p style={{ marginTop: 20 }}><a className="btn p" href={APP}>{t("Ouvrir l'app")}</a></p>
    </div>
  );
  return (
    <>
      <Tete titre={t("La scène dans ta poche")} echo="App" phrase={t("Les titres, les artistes et ton verset du jour, à un geste de ton écran d'accueil.")}>
        <div className="liens" style={{ marginTop: 28 }}><a className="btn p" href={APP}>{t("Ouvrir l'app")}</a><Va vers="installer">{t("L'installer")}</Va></div>
      </Tete>
      <section className="band">
        <div className="vit">
          <Vitrine ecran={<EcranSuite titres={titres} />} titre={t("Écouter à la suite")} phrase={t("Titres entiers, vidéos YouTube et extraits Spotify s'enchaînent tout seuls.")} />
          <Vitrine ecran={<EcranCarte t={t} />} titre={t("Partager des paroles")} phrase={t("Jusqu'à six lignes sur une image, en quatre couleurs.")} />
          <Vitrine ecran={<EcranReseau t={t} />} titre={t("Sans réseau")} phrase={t("Le son attend, puis reprend à la même seconde.")} />
        </div>
        <p style={{ marginTop: 34 }}><Link className="btn" href="/fonctionnalites">{t("Tout ce qu'elle sait faire")}</Link></p>
      </section>
      <section className="band clair deux" id="installer">{iphone ? [apple, android] : [android, apple]}</section>
    </>
  );
}

const VALEURS: [string, string][] = [
  ["L'indépendance d'abord", "Les artistes possèdent leurs œuvres et les diffusent directement, sans label ni intermédiaire."],
  ["La communauté avant l'algorithme", "La sélection vient de personnes qui écoutent vraiment, pas de mesures d'engagement."],
  ["Foi et créativité ensemble", "Le rap gospel se situe à la rencontre de la conviction et de l'exigence artistique."],
  ["Durable et transparent", "Les artistes gardent la propriété de leurs œuvres et de leurs liens. Nous restons clairs sur ce que nous construisons."],
];

export function PageApropos({ t }: { t: T }) {
  return (
    <>
      <Tete titre={t("La musique comme ministère")} echo={t("Ministère")} phrase={t("Rap Gospel est une plateforme indépendante, pensée pour les artistes et les communautés rap gospel : publier, partager et créer du lien, sans compromettre la foi ni la liberté artistique.")} />
      <section className="band">
        <div className="deux">
          {VALEURS.map(([h, p]) => <div key={h}><h2 style={{ fontSize: "clamp(22px,2.5vw,30px)", marginBottom: 12 }}>{t(h)}</h2><p className="doux" style={{ fontSize: 17 }}>{t(p)}</p></div>)}
        </div>
      </section>
      <section className="band clair">
        <h2>{t("Nous écrire")}</h2>
        <p style={{ marginTop: 14, fontSize: 20 }}><Link href="/contact">{t("La page des contacts")}</Link></p>
        <p style={{ marginTop: 10, fontSize: 20 }}>{t("Sur TikTok :")} <a href={TIKTOK}>@rapgospel.org</a></p>
      </section>
    </>
  );
}

const ESPACE: [string, string][][] = [
  [["Titres", "Tu les publies avec leur pochette, leur message et leur témoignage"], ["Albums et EP", "Tu les ranges et tu annonces une sortie à venir"], ["Paroles", "Tu les écris et tu les cales sur le son"], ["Invités", "Tu crédites ceux qui chantent avec toi"]],
  [["Liens", "Spotify, YouTube, Instagram et TikTok au même endroit"], ["Chiffres", "Écoutes, abonnés et pays"], ["Équipe", "Plusieurs personnes peuvent gérer la page"], ["Dossier de presse", "Une page prête à envoyer"]],
];

export function PageEspaceArtiste({ t }: { t: T }) {
  return (
    <>
      <Tete titre={t("Ta musique, ton message")} echo={t("Artistes")} phrase={t("Ce que tu peux faire avec une page artiste sur Rap Gospel.")} />
      <section className="band deux">
        {ESPACE.map((liste, i) => <dl key={i}>{liste.map(([a, b]) => <div key={a}><dt>{t(a)}</dt><dd>{t(b)}</dd></div>)}</dl>)}
      </section>
      <section className="band clair">
        <h2>{t("Commencer")}</h2>
        <div className="liens" style={{ marginTop: 22 }}><a className="btn p" href={`${APP}/inscription`}>{t("Créer mon compte")}</a><Link className="btn" href="/artists/recommend">{t("Proposer un artiste que j'aime")}</Link></div>
      </section>
    </>
  );
}

/** Drop 001 : identifiant des images, nom, couleur, phrase du dos (en anglais sur le t-shirt, jamais traduite). */
const TEES: [string, string, string, string][] = [["becoming", "Becoming", "Noir", "Becoming, not pretending."], ["purpose", "Purpose", "Blanc", "Built with purpose."], ["beyond", "Beyond", "Gris", "Beyond the ordinary."], ["faith", "Faith", "Vert forêt", "Faith over fear."]];

export function PageTshirts({ t }: { t: T }) {
  return (
    <>
      <Tete titre="T-shirts" echo="Drop 001" phrase={t("Drop 001, premier lot. Quatre t-shirts oversize, 100 % coton : le monogramme discret devant, le message dans le dos.")} />
      <section className="band tss">
        {TEES.map(([id, nom, couleur, phrase], k) => (
          <article key={id} className="ts">
            {/* eslint-disable @next/next/no-img-element */}
            <div className="tsv"><img src={`/site/tee-${id}-face.jpg`} alt={`${nom}, ${t(couleur)}, ${t("porté, vu de face")}`} loading="lazy" /><img src={`/site/tee-${id}-dos.jpg`} alt={`${nom}, ${t(couleur)}, ${t("porté, vu de dos")}`} loading="lazy" /></div>
            <div className="tst">
              <p className="doux">{t("Modèle")} 0{k + 1}, <span>{t(couleur)}</span></p>
              <h2>{nom}</h2>
              <p className="g phr">{phrase}</p>
              <div className="tsd"><img src={`/site/tee-${id}-logo.jpg`} alt={t("Le monogramme sur la poitrine")} loading="lazy" /><img src={`/site/tee-${id}-manche.jpg`} alt={t("L'étiquette orange sur la manche")} loading="lazy" /></div>
            </div>
            {/* eslint-enable @next/next/no-img-element */}
          </article>
        ))}
      </section>
      <section className="band clair">
        <h2 style={{ marginBottom: 26 }}>{t("Ce qu'il y a dessus")}</h2>
        <Grille t={t} colonnes={[
          ["Devant", [["Le monogramme", "Petit, sur la poitrine."]]],
          ["Le t-shirt", [["Coupe oversize", "Coupe ample."], ["100 % coton", "Les quatre modèles."]]],
          ["Dans le dos", [["Le message", "Une phrase par t-shirt, en grand."], ["Un code QR", "Sous la phrase, à scanner."]]],
          ["Sur la manche", [["L'étiquette orange", "Avec le monogramme."]]],
        ]} />
      </section>
      <section className="band deux">
        <div><h2>{t("Tu en veux un ?")}</h2></div>
        <div><p style={{ fontSize: 18, marginBottom: 24 }}>{t("Écris-nous, on te dit comment le recevoir.")}</p><Link className="btn p" href="/contact">{t("Nous écrire")}</Link></div>
      </section>
    </>
  );
}
