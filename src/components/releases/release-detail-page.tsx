"use client";

import { CollectionDetailPage } from "@/components/lecteur/collection-detail-page";

export function ReleaseDetailPage({ slug }: { slug: string }) {
  return <CollectionDetailPage slug={slug} endpoint="releases" />;
}
