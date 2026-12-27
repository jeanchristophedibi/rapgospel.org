import type { Metadata } from "next";
import { PlaylistsPage } from "@/components/playlists/playlists-page";
import { mapPlaylistListItem } from "@/lib/api/playlists";
import { getPublicJson, listOf } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Playlists de rap gospel",
  description: "Des playlists de rap gospel et de rap chrétien pour chaque moment : louange, motivation, nouveautés.",
  alternates: { canonical: "/playlists" },
};

export default async function Page() {
  const { data } = await getPublicJson("/playlists?per_page=24&sort=shuffle");
  return <PlaylistsPage initialItems={data ? listOf(data).map(mapPlaylistListItem) : undefined} />;
}
