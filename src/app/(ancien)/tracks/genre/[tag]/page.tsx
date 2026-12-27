import { redirect } from "next/navigation";

// Genres are now filters on /tracks.
export default async function Page({ params }: { params: Promise<{ tag: string }> }) {
  const { tag } = await params;
  redirect(`/tracks?tag=${encodeURIComponent(tag)}`);
}
