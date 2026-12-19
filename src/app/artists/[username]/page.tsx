import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArtistDetailPage } from "@/components/artists/artist-detail-page";
import { fetchApi } from "@/lib/api-base-url";
import { mapArtistDetail } from "@/lib/api/artists";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ username: string }> }): Promise<Metadata> {
  const { username } = await params;
  const response = await fetchApi(`/artists/${encodeURIComponent(username)}`, { headers: { Accept: "application/json" }, next: { revalidate: 300 } }).catch(() => null);
  if (!response?.ok) return { title: "Artiste" };

  const artist = mapArtistDetail((await response.json()) as Record<string, unknown>);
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
  const response = await fetchApi(`/artists/${encodeURIComponent(username)}`, { headers: { Accept: "application/json" }, next: { revalidate: 300 } }).catch(() => null);
  // Only a definite 404 is "not found"; an API outage keeps the page's own error state.
  if (response?.status === 404) notFound();

  return <ArtistDetailPage username={username} />;
}
