import { redirect } from "next/navigation";

// The profile shell was a duplicate of /artists/[username] that invented a profile for any name.
export default async function Page({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  redirect(`/artists/${encodeURIComponent(username)}`);
}
