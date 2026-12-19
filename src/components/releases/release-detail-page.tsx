"use client";

import { CollectionDetailPage } from "@/components/lecteur/collection-detail-page";
import type { ArtistDetailItem } from "@/lib/api/artists";
import type { PlaylistDetailItem } from "@/lib/api/playlists";

export function ReleaseDetailPage({ slug, initialItem, initialArtist }: { slug: string; initialItem?: PlaylistDetailItem; initialArtist?: ArtistDetailItem }) {
  return <CollectionDetailPage slug={slug} endpoint="releases" initialItem={initialItem} initialArtist={initialArtist} />;
}
