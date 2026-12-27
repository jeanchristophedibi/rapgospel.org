import type { Metadata } from "next";
import { Contact } from "@/components/site/contact";
import { SUJETS } from "@/components/site/contact-regles";
import { langue } from "@/components/site/langue";
import { Tete } from "@/components/site/tete";

export const metadata: Metadata = {
  title: "Contacts",
  description: "Une question, un projet ou un besoin d’aide ? Écris à l’équipe de Rap Gospel.",
  alternates: { canonical: "/contact" },
};
export const dynamic = "force-dynamic";

// ?sujet=Presse&artiste=… vient du dossier de presse d'un artiste : le formulaire s'ouvre prêt à écrire à son sujet.
const ANCIENS: Record<string, string> = { General: "Général", "Artist support": "Soutien aux artistes", Events: "Événements", Press: "Presse", Other: "Autre" };

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [{ t, locale }, { sujet, artiste }] = await Promise.all([langue(), searchParams]);
  const s = typeof sujet === "string" ? ANCIENS[sujet] ?? sujet : undefined;
  return (
    <>
      <Tete titre={t("Contacts")} echo={t("Contacts")} phrase={t("Une question, un projet ou un besoin de support ?")} />
      {/* Le formulaire n'apparaît que si l'envoi est branché : voir contact/envoyer/route.ts. */}
      <Contact ouvert={Boolean(process.env.RAPGOSPEL_CONTACT_URL)} locale={locale} sujet={s && SUJETS.includes(s) ? s : undefined} apropos={typeof artiste === "string" ? artiste.slice(0, 80) : undefined} />
    </>
  );
}
