import Link from "next/link";
import type { Titre } from "./donnees";
import { EcranCaler, EcranCarte, EcranLien, EcranReseau, EcranStats, EcranSuite } from "./ecrans";
import { Grille, Vitrine } from "./grille";
import { Tete } from "./tete";
import type { T } from "./texte";
import { Va } from "./va";

const OU: [string, boolean, boolean][] = [["Fiches d'artistes et de titres", true, true], ["La scène en chiffres", true, false], ["Verset du jour", true, true], ["Écouter", false, true], ["Paroles", false, true], ["Playlists et J'aime", false, true], ["Espace artiste", false, true]];

/** Ce que fait Rap Gospel : pour écouter, pour les artistes, pour tout le monde, et où se trouve chaque chose. */
export function PageFonctionnalites({ titres, t }: { titres: Titre[]; t: T }) {
  const un = titres.find((x) => x.photo);
  return (
    <>
      <Tete titre={t("Ce que fait Rap Gospel")} echo={t("Fonctions")} phrase={t("Un site pour s'informer, une app pour écouter, un espace pour les artistes.")} />
      <div className="band" style={{ paddingBlock: "30px 0" }}>
        <div className="saut" style={{ margin: 0 }}>
          <Va vers="f1" className="btn p">{t("Pour écouter")}</Va><Va vers="f2">{t("Pour les artistes")}</Va><Va vers="f3">{t("Pour tout le monde")}</Va><Va vers="f4">{t("Où trouver quoi")}</Va>
        </div>
      </div>
      <section className="band" id="f1">
        <div className="t"><h2>{t("Pour écouter")}</h2><Link href="/app">{t("Installer l'app")}</Link></div>
        <div className="vit">
          <Vitrine ecran={<EcranSuite titres={titres} />} titre={t("La file d'écoute")} phrase={t("Tu vois tout ce qui reste à jouer. Tu déplaces un titre, tu le retires, tu mélanges.")} />
          <Vitrine ecran={<EcranCarte t={t} />} titre={t("Les paroles à partager")} phrase={t("Tu choisis jusqu'à six lignes. L'app en fait une image, en quatre couleurs.")} />
          <Vitrine ecran={<EcranReseau t={t} />} titre={t("Le réseau qui coupe")} phrase={t("L'app te le dit, le son attend, puis reprend à la même seconde.")} />
        </div>
        <div style={{ marginTop: 56 }}>
          <Grille t={t} colonnes={[
            ["Le lecteur", [["Titres entiers, vidéos, extraits", "Rap Gospel, YouTube et Spotify se suivent sans que tu touches à rien."], ["Paroles", "Elles suivent la voix quand l'artiste les a calées."], ["Téléchargement", "Pour écouter sans réseau, si l'artiste l'autorise."]]],
            ["Ta musique", [["Playlists", "Crée, range et partage les tiennes."], ["J'aime", "Retrouve tous tes titres au même endroit."], ["Recherche", "Par titre, par artiste ou par genre."]]],
            ["Tes artistes", [["Suivre", "Une page que tu suis peut t'écrire quand un titre sort."], ["Commenter", "Dis à l'artiste ce que son titre te fait."], ["Notifications", "Tu choisis ce que tu reçois."]]],
          ]} />
        </div>
      </section>
      <section className="band clair" id="f2">
        <div className="t"><h2>{t("Pour les artistes")}</h2><Link href="/espace-artiste">{t("Commencer")}</Link></div>
        <div className="vit">
          <Vitrine ecran={<EcranCaler t={t} />} titre={t("Caler les paroles")} phrase={t("Tu écoutes, tu touches chaque ligne quand elle arrive. C'est tout.")} />
          <Vitrine ecran={<EcranLien photo={un?.photo} nom={un ? `${un.nom}, ${un.titre}` : "Rap Gospel"} />} titre={t("Le smart link")} phrase={t("Une seule adresse pour toutes les plateformes, à mettre dans ta bio.")} />
          <Vitrine ecran={<EcranStats t={t} />} titre={t("Les statistiques")} phrase={t("Écoutes par titre, pays et abonnés, pour savoir où l'on t'écoute.")} />
        </div>
        <div style={{ marginTop: 56 }}>
          <Grille t={t} colonnes={[
            ["Publier", [["Titres", "Le son, la pochette, le message et le témoignage derrière."], ["Albums et EP", "Tu ranges tes titres et tu choisis quand les montrer."], ["Extrait à partager", "La pochette, le titre et ton lien, pour Instagram, WhatsApp ou TikTok."], ["Crédits", "Chaque invité valide sa participation."]]],
            ["Faire connaître", [["Annonces", "Un message à tous tes abonnés. Réservé aux pages certifiées."], ["Proposer à l'équipe", "Un titre pour les sélections de Rap Gospel."], ["Dossier de presse", "Une page prête à envoyer à une radio ou à un organisateur."], ["Certification", "L'équipe vérifie ton identité, puis pose le badge."]]],
            ["Gérer", [["Page artiste", "Photo, bio, membres, réseaux et plateformes."], ["Équipe", "Plusieurs personnes peuvent s'en occuper avec toi."], ["Commentaires", "Tu lis tout et tu retires ce qui n'a pas sa place."], ["Messages", "Tu parles directement à l'équipe."]]],
          ]} />
        </div>
      </section>
      <section className="band" id="f3">
        <h2 style={{ marginBottom: 34 }}>{t("Pour tout le monde")}</h2>
        <Grille t={t} colonnes={[
          ["Découvrir", [["La scène", "Qui chante, avec qui, depuis quand."], ["Le message derrière", "Pourquoi le titre existe, écrit par l'artiste."]]],
          ["Chaque jour", [["Le verset", "Un verset à révéler, puis à partager."], ["Le titre du jour", "Un titre mis en avant sur l'accueil de l'app."]]],
          ["Participer", [["Proposer un artiste", "Il manque quelqu'un ? L'équipe écoute, puis le contacte."], ["Français et anglais", "L'app et l'espace artiste existent dans les deux langues."]]],
        ]} />
      </section>
      <section className="band clair" id="f4">
        <h2 style={{ marginBottom: 26 }}>{t("Où trouver quoi")}</h2>
        <table className="ou">
          <thead><tr><th /><th>{t("Le site")}</th><th>{t("L'app")}</th></tr></thead>
          <tbody>
            {OU.map(([quoi, site, app]) => (
              <tr key={quoi}><td>{t(quoi)}</td>{[site, app].map((oui, i) => (oui ? <td key={i} className="oui"><span style={{ position: "absolute", clipPath: "inset(50%)" }}>{t("Oui")}</span></td> : <td key={i}>{t("Non")}</td>))}</tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
