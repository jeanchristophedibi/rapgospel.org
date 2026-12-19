"use client";

import { CollectionListPage } from "@/components/lecteur/collection-list-page";
import type { PlaylistListItem } from "@/lib/api/playlists";

export function ReleasesPage({ initialItems }: { initialItems?: PlaylistListItem[] }) {
  return <CollectionListPage endpoint="releases" initialItems={initialItems} />;
}
