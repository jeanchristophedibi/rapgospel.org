import type { Metadata } from "next";
import { langue } from "@/components/site/langue";
import { PageEspaceArtiste } from "@/components/site/pages-simples";

export const metadata: Metadata = {
  title: "Espace artiste",
  description: "Publie tes titres, cale tes paroles, crédite tes invités et suis tes chiffres : ce que tu peux faire avec une page artiste sur Rap Gospel.",
  alternates: { canonical: "/espace-artiste" },
};

export default async function Page() {
  return <PageEspaceArtiste t={(await langue()).t} />;
}
