import type { Metadata } from "next";
import { ArticlesPage } from "@/components/articles/articles-page";

export const metadata: Metadata = {
  title: "Articles et actualités du rap gospel",
  description: "Sorties, portraits d’artistes et actualités de la scène rap gospel.",
  alternates: { canonical: "/articles" },
};

export const dynamic = "force-dynamic";

export default function Page() {
  return <ArticlesPage />;
}