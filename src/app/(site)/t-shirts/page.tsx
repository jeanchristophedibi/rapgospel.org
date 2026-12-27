import type { Metadata } from "next";
import { langue } from "@/components/site/langue";
import { PageTshirts } from "@/components/site/pages-simples";

export const metadata: Metadata = {
  title: "T-shirts Rap Gospel, Drop 001",
  description: "Quatre t-shirts oversize, 100 % coton : le monogramme devant, le message dans le dos.",
  alternates: { canonical: "/t-shirts" },
};

export default async function Page() {
  return <PageTshirts t={(await langue()).t} />;
}
