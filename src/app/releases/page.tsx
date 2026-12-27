import type { Metadata } from "next";
import { ReleasesPage } from "@/components/releases/releases-page";
import { mapPlaylistListItem } from "@/lib/api/playlists";
import { getPublicJson, listOf } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Sorties de rap gospel",
  description: "Les dernières sorties de rap gospel et de rap chrétien : singles, EP et albums.",
  alternates: { canonical: "/releases" },
};

export default async function Page() {
  const { data } = await getPublicJson("/releases?per_page=24");
  return <ReleasesPage initialItems={data ? listOf(data).map(mapPlaylistListItem) : undefined} />;
}
