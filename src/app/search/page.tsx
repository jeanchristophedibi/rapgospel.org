import type { Metadata } from "next";
import { SearchPage } from "@/components/search/search-page";

export const metadata: Metadata = {
  title: "Recherche",
  description: "Cherche un titre, un artiste ou un projet sur Rap Gospel.",
  alternates: { canonical: "/search" },
  robots: { index: false }, // result pages have no place in search engines
};

export const dynamic = "force-dynamic";

export default function Page() {
  return <SearchPage />;
}