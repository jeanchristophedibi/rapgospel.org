import Link from "next/link";
import SiteLayout from "@/app/(site)/layout";
import { Bonhomme } from "@/components/site/images";
import { langue } from "@/components/site/langue";
import { Echo, Mots } from "@/components/site/mots";

/** Une adresse qui ne mène nulle part : le bonhomme se gratte la tête. */
export default async function NotFound() {
  const { t } = await langue();
  return (
    <SiteLayout>
      <section className="band nuit tete">
        <Echo mot="404" />
        <h1><Mots texte={t("Page introuvable")} /></h1>
        <p>{t("Cette adresse ne mène nulle part. Le titre ou l'artiste a peut-être changé de nom.")}</p>
        <div className="liens" style={{ marginTop: 28 }}><Link className="btn p" href="/">{t("Retour à l'accueil")}</Link></div>
      </section>
      <section className="band" style={{ display: "grid", justifyItems: "center" }}>
        <div className="cb" aria-hidden="true" style={{ width: "min(100%, 300px)" }}><Bonhomme pose="perdu" /></div>
      </section>
    </SiteLayout>
  );
}
