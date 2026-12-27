import type { Metadata } from "next";
import { headers } from "next/headers";
import { tousLesTitres } from "@/components/site/donnees";
import { langue } from "@/components/site/langue";
import { PageApp } from "@/components/site/pages-simples";

export const metadata: Metadata = {
  title: { absolute: "L’app Rap Gospel" },
  description: "Installe l’app Rap Gospel sur ton téléphone, Android ou iPhone, et écoute tes rappeurs gospel partout.",
  alternates: { canonical: "/app" },
};

export default async function Page() {
  const [{ t }, titres, entetes] = await Promise.all([langue(), tousLesTitres(), headers()]);
  return <PageApp titres={titres} iphone={/iPhone|iPad|iPod/.test(entetes.get("user-agent") ?? "")} t={t} />;
}
