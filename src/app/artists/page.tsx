import { ArtistsPage } from "@/components/artists/artists-page";
import { mapArtistListItem } from "@/lib/api/artists";
import { getPublicJson, listOf } from "@/lib/catalog";

export default async function Page() {
  const { data } = await getPublicJson("/artists?per_page=24&sort=shuffle");
  return <ArtistsPage initialArtists={data ? listOf(data).map(mapArtistListItem) : undefined} />;
}
