import type { Metadata } from "next";
import { lireSortie, tousLesTitres, toutesLesSorties } from "@/components/site/donnees";
import { langue } from "@/components/site/langue";
import { PageAlbums } from "@/components/site/page-albums";

export const metadata: Metadata = {
  title: "Albums et EP de rap gospel",
  description: "Les albums, EP et projets des artistes de rap gospel, avec la liste de leurs titres.",
  alternates: { canonical: "/albums" },
};

export default async function Page() {
  const [{ locale }, sorties, titres] = await Promise.all([langue(), toutesLesSorties(), tousLesTitres()]);
  const projets = (await Promise.all(sorties.filter((s) => s.genre !== "single").slice(0, 40).map(async (s) => ({ s, titres: (await lireSortie(s.slug))?.titres ?? [] })))).filter((p) => p.titres.length);
  const dedans = new Set(projets.flatMap((p) => p.titres.map((x) => x.slug)));
  return <PageAlbums projets={projets} seuls={titres.filter((x) => !dedans.has(x.slug)).length} locale={locale} />;
}
