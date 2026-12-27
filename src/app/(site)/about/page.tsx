import type { Metadata } from "next";
import { langue } from "@/components/site/langue";
import { PageApropos } from "@/components/site/pages-simples";

export const metadata: Metadata = {
  title: "À propos",
  description: "Rap Gospel est une plateforme indépendante pour les artistes et les communautés rap gospel : publier, partager et créer du lien.",
  alternates: { canonical: "/about" },
};

export default async function Page() {
  return <PageApropos t={(await langue()).t} />;
}
