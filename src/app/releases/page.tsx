import { ReleasesPage } from "@/components/releases/releases-page";
import { mapPlaylistListItem } from "@/lib/api/playlists";
import { getPublicJson, listOf } from "@/lib/catalog";

export default async function Page() {
  const { data } = await getPublicJson("/releases?per_page=24");
  return <ReleasesPage initialItems={data ? listOf(data).map(mapPlaylistListItem) : undefined} />;
}
