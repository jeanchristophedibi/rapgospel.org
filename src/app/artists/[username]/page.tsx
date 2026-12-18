import { ArtistDetailPage } from "@/components/artists/artist-detail-page";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;

  return <ArtistDetailPage username={username} />;
}