import { TracksPage } from "@/components/tracks/tracks-page";
import { normalizeTrackTag } from "@/lib/api/tracks";

export const dynamic = "force-dynamic";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ tag?: string }>;
}) {
  const { tag } = await searchParams;
  const selectedTag = normalizeTrackTag(tag);

  return <TracksPage selectedTag={selectedTag} />;
}