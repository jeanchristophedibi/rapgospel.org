import { notFound, redirect } from "next/navigation";

// Old profile tabs. They were empty shells: the artist page shows all of it.
const TABS = new Set(["albums", "articles", "followees", "followers", "links", "playlists", "press-kit", "tracks"]);

export default async function Page({ params }: { params: Promise<{ username: string; rest: string[] }> }) {
  const { username, rest } = await params;
  if (rest.length === 1 && (rest[0] === "presse" || rest[0] === "press-kit")) redirect(`/artists/${encodeURIComponent(username)}/presse`);
  if (rest.length !== 1 || !TABS.has(rest[0])) notFound();
  redirect(`/artists/${encodeURIComponent(username)}`);
}
