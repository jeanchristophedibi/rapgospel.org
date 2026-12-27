import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArtistDetailPage } from "@/components/artists/artist-detail-page";
import { JsonLd } from "@/components/system/json-ld";
import { mapArtistDetail, mapArtistListItem } from "@/lib/api/artists";
import { getPublicJson, listOf } from "@/lib/catalog";
import { artistJsonLd, publicDescription } from "@/lib/json-ld";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export async function generateMetadata({ params }: { params: Promise<{ username: string }> }): Promise<Metadata> {
  const { username } = await params;
  const { data } = await getPublicJson(`/artists/${encodeURIComponent(username)}`);
  if (!data) return { title: "Artiste" };

  const artist = mapArtistDetail(data);
  const name = artist.full_name || artist.username;
  const description = publicDescription(artist.bio) ?? `Les titres et projets de ${name} sur rapgospel.org.`;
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
  const [artist, others] = await Promise.all([getPublicJson(`/artists/${encodeURIComponent(username)}`), getPublicJson("/artists?per_page=12")]);
  // Only a definite 404 is "not found"; an API outage keeps the page's own error state.
  if (artist.status === 404) notFound();
  const initialArtist = artist.data ? mapArtistDetail(artist.data) : undefined;

  return (
    <>
      {initialArtist ? <JsonLd data={artistJsonLd(SITE_URL, initialArtist)} /> : null}
      <ArtistDetailPage
        key={username}
        username={username}
        initialArtist={initialArtist}
        initialRelated={others.data ? listOf(others.data).map(mapArtistListItem) : undefined}
      />
    </>
  );
}
