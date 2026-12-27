import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PlaylistDetailPage } from "@/components/playlists/playlist-detail-page";
import { mapArtistDetail } from "@/lib/api/artists";
import { mapPlaylistDetail } from "@/lib/api/playlists";
import { getPublicJson } from "@/lib/catalog";
import { collectionMetadata } from "@/lib/collection-metadata";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  return collectionMetadata("playlists", (await params).slug);
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { status, data } = await getPublicJson(`/playlists/${encodeURIComponent(slug)}`);
  if (status === 404) notFound();
  const item = data ? mapPlaylistDetail(data) : undefined;
  const artist = item?.user.username ? (await getPublicJson(`/artists/${encodeURIComponent(item.user.username)}`)).data : null;

  return <PlaylistDetailPage key={slug} slug={slug} initialItem={item} initialArtist={artist ? mapArtistDetail(artist) : undefined} />;
}
