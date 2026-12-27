import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ReleaseDetailPage } from "@/components/releases/release-detail-page";
import { JsonLd } from "@/components/system/json-ld";
import { mapArtistDetail } from "@/lib/api/artists";
import { mapPlaylistDetail } from "@/lib/api/playlists";
import { getPublicJson } from "@/lib/catalog";
import { collectionMetadata } from "@/lib/collection-metadata";
import { albumJsonLd } from "@/lib/json-ld";
import { SITE_URL } from "@/lib/site";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  return collectionMetadata("releases", (await params).slug);
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { status, data } = await getPublicJson(`/releases/${encodeURIComponent(slug)}`);
  if (status === 404) notFound();
  const item = data ? mapPlaylistDetail(data) : undefined;
  const artist = item?.user.username ? (await getPublicJson(`/artists/${encodeURIComponent(item.user.username)}`)).data : null;

  return (
    <>
      {item ? <JsonLd data={albumJsonLd(SITE_URL, item)} /> : null}
      <ReleaseDetailPage key={slug} slug={slug} initialItem={item} initialArtist={artist ? mapArtistDetail(artist) : undefined} />
    </>
  );
}
