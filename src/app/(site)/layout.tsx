import "@/components/site/site.css";
import "@/components/site/site-plus.css";
import { Entete } from "@/components/site/entete";
import { langue } from "@/components/site/langue";
import { Mouvement } from "@/components/site/mouvement";
import { Pied } from "@/components/site/pied";

/** La coquille du nouveau site : en-tête noir, page, pied de page. Tout son style vit sous `.rg`. */
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const { t } = await langue();
  const liens = [
    { href: "/artists", nom: t("Artistes") },
    { href: "/tracks", nom: t("Titres") },
    { href: "/albums", nom: t("Albums et EP"), aussi: ["/releases"] },
    { href: "/scene", nom: t("La scène") },
    { href: "/fonctionnalites", nom: t("Fonctionnalités") },
  ];
  const suite = [
    { href: "/verset", nom: t("Verset du jour") },
    { href: "/espace-artiste", nom: t("Espace artiste") },
    { href: "/app", nom: t("L'app") },
    { href: "/t-shirts", nom: t("T-shirts") },
    { href: "/about", nom: t("À propos") },
    { href: "/contact", nom: t("Contacts") },
  ];
  return (
    <div className="rg">
      {/* Avant le premier affichage : sinon la page se montre, disparaît, puis revient en s'animant. Voir mouvement.tsx. */}
      <script dangerouslySetInnerHTML={{ __html: `matchMedia("(prefers-reduced-motion:reduce)").matches||document.documentElement.classList.add("mv")` }} />
      <Entete liens={liens} suite={suite} textes={{ ouvrir: t("Ouvrir l'app"), menu: t("Ouvrir le menu"), fermer: t("Fermer le menu") }} />
      <main id="vue" tabIndex={-1} style={{ outline: 0 }}>{children}</main>
      <Pied t={t} />
      <Mouvement />
    </div>
  );
}
