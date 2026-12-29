import type { Metadata } from "next";
import { Accueil } from "@/components/site/accueil";
import { artistesDuMur, tousLesArtistes, tousLesTitres, toutesLesSorties } from "@/components/site/donnees";
import { langue } from "@/components/site/langue";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const revalidate = 60;
export const metadata: Metadata = { alternates: { canonical: "/" } };

// Dit aux moteurs de recherche le nom et le logo du site.
const DONNEES = JSON.stringify({
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: SITE_NAME, url: `${SITE_URL}/`, logo: `${SITE_URL}/logo/logo-black.png`, sameAs: ["https://www.tiktok.com/@rapgospel.org"] },
    { "@type": "WebSite", name: SITE_NAME, alternateName: "rapgospel.org", url: `${SITE_URL}/`, inLanguage: "fr", publisher: { "@id": `${SITE_URL}/#organization` } },
  ],
});

export default async function Page() {
  const [{ t, locale }, titres, artistes, melange, sorties] = await Promise.all([langue(), tousLesTitres(), tousLesArtistes(), artistesDuMur(), toutesLesSorties()]);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: DONNEES }} />
      <Accueil titres={titres} artistes={artistes} melange={melange} projets={sorties.filter((s) => s.genre !== "single").length} t={t} locale={locale} />
    </>
  );
}
