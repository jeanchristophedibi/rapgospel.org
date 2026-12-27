import type { Metadata } from "next";
import { tousLesArtistes, tousLesTitres } from "@/components/site/donnees";
import { langue } from "@/components/site/langue";
import { PageArtistes, type Invite } from "@/components/site/page-artistes";

export const metadata: Metadata = {
  title: "Artistes de rap gospel",
  description: "Découvre les rappeurs gospel de Côte d’Ivoire et d’Afrique francophone : leurs titres, leurs projets et leur histoire.",
  alternates: { canonical: "/artists" },
};

export default async function Page() {
  const [{ locale }, artistes, titres] = await Promise.all([langue(), tousLesArtistes(), tousLesTitres()]);
  // Les invités qui n'ont pas de page : on dit sur quel titre on les entend.
  const invites = new Map<string, Invite>();
  for (const x of titres) for (const g of x.invites) if (!g.id && !invites.has(g.nom)) invites.set(g.nom, { nom: g.nom, slug: x.slug, sur: `${x.titre}, ${x.nom}` });
  return <PageArtistes artistes={artistes} invites={[...invites.values()]} locale={locale} />;
}
