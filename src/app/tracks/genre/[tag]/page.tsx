import { TracksGenrePage } from "@/components/tracks/tracks-genre-page";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ tag: string }> }) {
  const { tag } = await params;

  return <TracksGenrePage tag={tag} />;
}