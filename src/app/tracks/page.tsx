import type { Metadata } from "next";
import { TracksPage } from "@/components/tracks/tracks-page";
import { getPublicJson, listOf } from "@/lib/catalog";
import { mapPlaylistListItem } from "@/lib/api/playlists";
import { mapTrackListItem, normalizeTrackTag, trackTagQuery } from "@/lib/api/tracks";

export const metadata: Metadata = {
  title: "Titres de rap gospel à écouter",
  description: "Écoute les derniers titres de rap gospel et de rap chrétien : sons ivoiriens et africains, nouveautés et classiques, en un seul endroit.",
  alternates: { canonical: "/tracks" },
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ tag?: string }>;
}) {
  const { tag } = await searchParams;
  const selectedTag = normalizeTrackTag(tag);
  // Both lists at once, on the server: the page arrives with its rows instead of a spinner.
  const [tracks, releases] = await Promise.all([
    getPublicJson(`/tracks?per_page=24&page=1${trackTagQuery(selectedTag)}`),
    getPublicJson("/releases?per_page=1"),
  ]);
  const featured = listOf(releases.data)[0];

  return (
    <TracksPage
      selectedTag={selectedTag}
      initial={tracks.data ? { tracks: listOf(tracks.data).map(mapTrackListItem), lastPage: Number((tracks.data.meta as { last_page?: number } | undefined)?.last_page ?? 1) } : undefined}
      initialFeatured={featured ? mapPlaylistListItem(featured) : undefined}
    />
  );
}
