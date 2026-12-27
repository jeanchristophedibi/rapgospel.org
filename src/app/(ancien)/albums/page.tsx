import type { Metadata } from "next";
import { AlbumsPage } from "@/components/albums/albums-page";
import { mapPlaylistListItem } from "@/lib/api/playlists";
import { getPublicJson, listOf } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Albums et EP de rap gospel",
  description: "Les albums, EP et projets des artistes de rap gospel, à écouter en entier sur Rap Gospel.",
  alternates: { canonical: "/albums" },
};

export default async function Page() {
  const { data } = await getPublicJson("/albums?per_page=24");
  return <AlbumsPage initialItems={data ? listOf(data).map(mapPlaylistListItem) : undefined} />;
}
