import { PlaylistsPage } from "@/components/playlists/playlists-page";
import { mapPlaylistListItem } from "@/lib/api/playlists";
import { getPublicJson, listOf } from "@/lib/catalog";

export default async function Page() {
  const { data } = await getPublicJson("/playlists?per_page=24&sort=shuffle");
  return <PlaylistsPage initialItems={data ? listOf(data).map(mapPlaylistListItem) : undefined} />;
}
