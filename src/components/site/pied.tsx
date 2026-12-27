import Link from "next/link";
import { APP } from "./entete";
import { Reglages } from "./reglages";
import type { T } from "./texte";

/** Le pied de page : trois colonnes de liens, le ticket vers l'app, puis la ligne des réglages. */
export function Pied({ t }: { t: T }) {
  const col = (titre: string, liens: [string, string][]) => (
    <div>
      <h3>{t(titre)}</h3>
      <ul>{liens.map(([href, nom]) => <li key={href}>{href.startsWith("http") ? <a href={href}>{t(nom)}</a> : <Link href={href}>{t(nom)}</Link>}</li>)}</ul>
    </div>
  );
  return (
    <footer className="nuit">
      <div className="band pied">
        {col("Découvrir", [["/artists", "Artistes"], ["/tracks", "Titres"], ["/albums", "Albums et EP"], ["/scene", "La scène en chiffres"], ["/verset", "Verset du jour"]])}
        {col("Artistes", [["/espace-artiste", "Espace artiste"], ["/fonctionnalites", "Fonctionnalités"], [`${APP}/proposer`, "Proposer un artiste"]])}
        {col("Rap Gospel", [["/app", "L'app"], ["/about", "À propos"], ["/t-shirts", "T-shirts"], ["/contact", "Contacts"], ["https://www.tiktok.com/@rapgospel.org", "TikTok"]])}
        <div className="promo tk">
          <div className="g">{t("Pour écouter, c'est dans l'app")}</div>
          <p>{t("Android et iPhone, sans passer par un magasin d'applications.")}</p>
          <Link className="btn" style={{ background: "#14150f", color: "#fff" }} href="/app">{t("Installer l'app")}</Link>
        </div>
      </div>
      <div className="bas2">
        <span>Rap Gospel {new Date().getFullYear()}</span>
        <Link href="/privacy">{t("Confidentialité")}</Link>
        <Link href="/terms_and_conditions">{t("Conditions")}</Link>
        <Link href="/cookies">{t("Choix des cookies")}</Link>
        <Reglages forme="long" />
      </div>
    </footer>
  );
}
