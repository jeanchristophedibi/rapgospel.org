"use client";

import { CollectionDetailPage } from "@/components/lecteur/collection-detail-page";
import type { ArtistDetailItem } from "@/lib/api/artists";
import type { PlaylistDetailItem } from "@/lib/api/playlists";

export function AlbumDetailPage({ slug, initialItem, initialArtist }: { slug: string; initialItem?: PlaylistDetailItem; initialArtist?: ArtistDetailItem }) {
  return <CollectionDetailPage slug={slug} endpoint="albums" initialItem={initialItem} initialArtist={initialArtist} />;
}
