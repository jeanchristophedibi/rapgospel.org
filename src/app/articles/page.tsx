import type { Metadata } from "next";
import { ArticlesPage } from "@/components/articles/articles-page";
import { mapArticle } from "@/lib/api/articles";
import { getPublicJson, listOf } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Articles et actualités du rap gospel",
  description: "Sorties, portraits d’artistes et actualités de la scène rap gospel.",
  alternates: { canonical: "/articles" },
};

export const dynamic = "force-dynamic";

export default async function Page() {
  const { data } = await getPublicJson("/articles");
  return <ArticlesPage initialItems={data ? listOf(data).map(mapArticle) : undefined} />;
}
