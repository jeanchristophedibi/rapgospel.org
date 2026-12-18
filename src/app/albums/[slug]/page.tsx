import { AlbumDetailPage } from "@/components/albums/album-detail-page";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  return <AlbumDetailPage slug={slug} />;
}