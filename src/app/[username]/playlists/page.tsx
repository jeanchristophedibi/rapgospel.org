import { ProfilePlaylistsPage } from "@/components/profile/profile-playlists-page";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  return <ProfilePlaylistsPage username={username} />;
}