import { notFound } from "next/navigation";
import { EmbeddedTrackPlayer } from "@/components/player/embedded-track-player";
import { fetchTrackDetail } from "@/lib/api/tracks";

export const dynamic = "force-dynamic";

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const result = await fetchTrackDetail(slug);

  if (!result.ok) {
    if (result.notFound) {
      notFound();
    }

    throw new Error(result.error);
  }

  return <EmbeddedTrackPlayer track={result.track} />;
}
