import type { Metadata } from "next";
import { AlbumsPage } from "@/components/albums/albums-page";
import { mapPlaylistListItem } from "@/lib/api/playlists";
import { getPublicJson, listOf } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Albums de rap gospel",
  description: "Les albums de rap gospel et de rap chrétien, à écouter titre par titre.",
  alternates: { canonical: "/albums" },
};

export default async function Page() {
  const { data } = await getPublicJson("/albums?per_page=24");
  return <AlbumsPage initialItems={data ? listOf(data).map(mapPlaylistListItem) : undefined} />;
}
