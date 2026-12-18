"use client";

import { CollectionDetailPage } from "@/components/lecteur/collection-detail-page";

export function PlaylistDetailPage({ slug }: { slug: string }) {
  return <CollectionDetailPage slug={slug} endpoint="playlists" />;
}
