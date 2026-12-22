import { ContactPage } from "@/components/contact/contact-page";

export const dynamic = "force-dynamic";

// ?sujet=Press&artiste=… comes from an artist's press kit: the form opens ready to write to the team about them.
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { sujet, artiste } = await searchParams;
  return <ContactPage subject={typeof sujet === "string" ? sujet : undefined} artist={typeof artiste === "string" ? artiste.slice(0, 80) : undefined} />;
}