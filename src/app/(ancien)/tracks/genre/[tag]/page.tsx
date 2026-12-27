import { redirect } from "next/navigation";

// A genre is now a word looked for on /tracks.
export default async function Page({ params }: { params: Promise<{ tag: string }> }) {
  const { tag } = await params;
  redirect(`/tracks?q=${encodeURIComponent(decodeURIComponent(tag).replace(/-/g, " "))}`);
}
