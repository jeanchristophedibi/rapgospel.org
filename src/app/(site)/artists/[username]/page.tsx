import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { lireArtiste } from "@/components/site/donnees";
import { FicheArtiste } from "@/components/site/fiche-artiste";
import { langue } from "@/components/site/langue";
import { JsonLd } from "@/components/system/json-ld";
import { de } from "@/lib/artist-name";
import { mapArtistDetail } from "@/lib/api/artists";
import { getPublicJson } from "@/lib/catalog";
import { artistJsonLd, publicDescription } from "@/lib/json-ld";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export async function generateMetadata({ params }: { params: Promise<{ username: string }> }): Promise<Metadata> {
  const { username } = await params;
  const { data } = await getPublicJson(`/artists/${encodeURIComponent(username)}`);
  if (!data) return { title: "Artiste" };

  const artist = mapArtistDetail(data);
  const name = artist.full_name || artist.username;
  const description = publicDescription(artist.bio) ?? `Les titres et projets ${de(name)} sur rapgospel.org.`;
  const image = artist.avatar_url.large;

  return {
    title: name,
    description,
    alternates: { canonical: `/artists/${username}` },
    openGraph: { siteName: SITE_NAME, locale: "fr_FR", title: name, description, type: "profile", url: `/artists/${username}`, images: image ? [image] : undefined },
    twitter: { card: image ? "summary_large_image" : "summary", title: name, description },
  };
}

export default async function Page({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const [{ t, locale }, lu, brut] = await Promise.all([langue(), lireArtiste(username), getPublicJson(`/artists/${encodeURIComponent(username)}`)]);
  // Seul un vrai 404 est « introuvable ».
  if (lu === null) notFound();
  if (!lu) throw new Error("Catalogue injoignable");
  return (
    <>
      {brut.data ? <JsonLd data={artistJsonLd(SITE_URL, mapArtistDetail(brut.data))} /> : null}
      <FicheArtiste a={lu.artiste} titres={lu.titres} sorties={lu.sorties} invite={lu.invite} membres={lu.membres} liens={lu.liens} t={t} locale={locale} />
    </>
  );
}
