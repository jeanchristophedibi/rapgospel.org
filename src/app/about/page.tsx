import type { Metadata } from "next";
import { AboutPage } from "@/components/about/about-page";

export const metadata: Metadata = {
  title: "À propos",
  description: "Rap Gospel, la plateforme du rap qui porte la foi : née à Abidjan pour donner une place aux artistes de rap gospel.",
  alternates: { canonical: "/about" },
};

export const dynamic = "force-dynamic";

export default function Page() {
  return <AboutPage />;
}