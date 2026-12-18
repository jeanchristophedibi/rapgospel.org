import { TrackDetailPage } from "@/components/tracks/track-detail-page";

export const dynamic = "force-dynamic";

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <TrackDetailPage slug={slug} />;
}