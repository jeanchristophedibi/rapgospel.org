import type { Metadata } from "next";
import { tousLesTitres } from "@/components/site/donnees";
import { langue } from "@/components/site/langue";
import { PageFonctionnalites } from "@/components/site/page-fonctionnalites";

export const metadata: Metadata = {
  title: "Ce que fait Rap Gospel",
  description: "Écouter à la suite, partager des paroles, caler ses textes, un seul lien pour toutes les plateformes : ce que font le site, l’app et l’espace artiste.",
  alternates: { canonical: "/fonctionnalites" },
};

export default async function Page() {
  const [{ t }, titres] = await Promise.all([langue(), tousLesTitres()]);
  return <PageFonctionnalites titres={titres} t={t} />;
}
