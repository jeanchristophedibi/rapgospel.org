import type { Metadata } from "next";
import { AboutPage } from "@/components/about/about-page";

export const metadata: Metadata = {
  title: "À propos",
  description: "Rap Gospel est une plateforme indépendante pensée pour les artistes et les communautés du rap gospel.",
  alternates: { canonical: "/about" },
};

export const dynamic = "force-dynamic";

export default function Page() {
  return <AboutPage />;
}