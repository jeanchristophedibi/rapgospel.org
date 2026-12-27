import type { Metadata } from "next";
import { ContactPage } from "@/components/contact/contact-page";

export const metadata: Metadata = {
  title: "Contact",
  description: "Une question, un partenariat, besoin d’aide en tant qu’artiste ? Écris à l’équipe de Rap Gospel.",
  alternates: { canonical: "/contact" },
};

export const dynamic = "force-dynamic";

// ?sujet=Press&artiste=… comes from an artist's press kit: the form opens ready to write to the team about them.
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { sujet, artiste } = await searchParams;
  return <ContactPage subject={typeof sujet === "string" ? sujet : undefined} artist={typeof artiste === "string" ? artiste.slice(0, 80) : undefined} />;
}