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
  return (
    <div className="rg">
      <Entete liens={liens} ouvrir={t("Ouvrir l'app")} />
      <main id="vue" tabIndex={-1} style={{ outline: 0 }}>{children}</main>
      <Pied t={t} />
      <Mouvement />
    </div>
  );
}
