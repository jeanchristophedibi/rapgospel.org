import type { Metadata } from "next";
import { tousLesArtistes, tousLesTitres } from "@/components/site/donnees";
import { ListeTitres } from "@/components/site/liste-titres";
import { langue } from "@/components/site/langue";

export const metadata: Metadata = {
  title: "Titres de rap gospel",
  description: "Tous les titres de rap gospel et de rap chrétien répertoriés : sons ivoiriens et africains, nouveautés et classiques, année par année.",
  alternates: { canonical: "/tracks" },
};

export default async function Page() {
  const [{ locale }, titres, artistes] = await Promise.all([langue(), tousLesTitres(), tousLesArtistes()]);
  return <ListeTitres titres={titres} artistes={artistes} locale={locale} />;
}
