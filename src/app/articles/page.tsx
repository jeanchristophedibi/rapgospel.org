import type { Metadata } from "next";
import { ArticlesPage } from "@/components/articles/articles-page";

export const metadata: Metadata = {
  title: "Articles sur le rap gospel",
  description: "Les articles de Rap Gospel sur le rap chrétien, ses artistes et leurs sorties.",
  alternates: { canonical: "/articles" },
};

export const dynamic = "force-dynamic";

export default function Page() {
  return <ArticlesPage />;
}