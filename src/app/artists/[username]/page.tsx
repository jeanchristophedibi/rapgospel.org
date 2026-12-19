import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArtistDetailPage } from "@/components/artists/artist-detail-page";
import { mapArtistDetail, mapArtistListItem } from "@/lib/api/artists";
import { getPublicJson, listOf } from "@/lib/catalog";

export async function generateMetadata({ params }: { params: Promise<{ username: string }> }): Promise<Metadata> {
  const { username } = await params;
  const { data } = await getPublicJson(`/artists/${encodeURIComponent(username)}`);
  if (!data) return { title: "Artiste" };

  const artist = mapArtistDetail(data);
  const name = artist.full_name || artist.username;
  const description = artist.bio ? artist.bio.slice(0, 200) : `Les titres et projets de ${name} sur rapgospel.org.`;
  const image = artist.avatar_url.large;

  return {
    title: name,
    description,
    alternates: { canonical: `/artists/${username}` },
    openGraph: { title: name, description, type: "profile", url: `/artists/${username}`, images: image ? [image] : undefined },
    twitter: { card: image ? "summary_large_image" : "summary", title: name, description },
  };
}

export default async function Page({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const [artist, others] = await Promise.all([getPublicJson(`/artists/${encodeURIComponent(username)}`), getPublicJson("/artists?per_page=12")]);
  // Only a definite 404 is "not found"; an API outage keeps the page's own error state.
  if (artist.status === 404) notFound();

  return (
    <ArtistDetailPage
      key={username}
      username={username}
      initialArtist={artist.data ? mapArtistDetail(artist.data) : undefined}
      initialRelated={others.data ? listOf(others.data).map(mapArtistListItem) : undefined}
    />
  );
}
