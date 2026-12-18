"use client";

import { CollectionDetailPage } from "@/components/lecteur/collection-detail-page";

export function AlbumDetailPage({ slug }: { slug: string }) {
  return <CollectionDetailPage slug={slug} endpoint="albums" />;
}
