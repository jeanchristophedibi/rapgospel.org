import type { Metadata } from "next";
import { tousLesArtistes, tousLesTitres, toutesLesSorties } from "@/components/site/donnees";
import { langue } from "@/components/site/langue";
import { PageScene } from "@/components/site/page-scene";

export const metadata: Metadata = {
  title: "La scène rap gospel en chiffres",
  description: "Titres par artiste, sorties par année, qui chante avec qui : la scène rap gospel francophone en chiffres.",
  alternates: { canonical: "/scene" },
};
export const revalidate = 60;

export default async function Page() {
  const [{ t, locale }, titres, artistes, sorties] = await Promise.all([langue(), tousLesTitres(), tousLesArtistes(), toutesLesSorties()]);
  return <PageScene titres={titres} artistes={artistes} projets={sorties.filter((s) => s.genre !== "single").length} t={t} locale={locale} />;
}
