import { AlbumsPage } from "@/components/albums/albums-page";
import { mapPlaylistListItem } from "@/lib/api/playlists";
import { getPublicJson, listOf } from "@/lib/catalog";

export default async function Page() {
  const { data } = await getPublicJson("/albums?per_page=24");
  return <AlbumsPage initialItems={data ? listOf(data).map(mapPlaylistListItem) : undefined} />;
}
