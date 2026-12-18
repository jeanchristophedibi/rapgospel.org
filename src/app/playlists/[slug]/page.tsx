import { PlaylistDetailPage } from "@/components/playlists/playlist-detail-page";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  return <PlaylistDetailPage slug={slug} />;
}