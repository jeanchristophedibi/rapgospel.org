import type { Metadata } from "next";
import { ArtistsPage } from "@/components/artists/artists-page";
import { mapArtistListItem } from "@/lib/api/artists";
import { getPublicJson, listOf } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Artistes de rap gospel",
  description: "Découvre les artistes de rap gospel et de rap chrétien, ivoiriens et africains : leurs titres, leurs projets et leurs liens.",
  alternates: { canonical: "/artists" },
};

export default async function Page() {
  const { data } = await getPublicJson("/artists?per_page=24&sort=shuffle");
  return <ArtistsPage initialArtists={data ? listOf(data).map(mapArtistListItem) : undefined} />;
}
