import { notFound } from "next/navigation";
import { AlbumDetailPage } from "@/components/albums/album-detail-page";
import { mapArtistDetail } from "@/lib/api/artists";
import { mapPlaylistDetail } from "@/lib/api/playlists";
import { getPublicJson } from "@/lib/catalog";

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { status, data } = await getPublicJson(`/albums/${encodeURIComponent(slug)}`);
  if (status === 404) notFound();
  const item = data ? mapPlaylistDetail(data) : undefined;
  const artist = item?.user.username ? (await getPublicJson(`/artists/${encodeURIComponent(item.user.username)}`)).data : null;

  return <AlbumDetailPage key={slug} slug={slug} initialItem={item} initialArtist={artist ? mapArtistDetail(artist) : undefined} />;
}
