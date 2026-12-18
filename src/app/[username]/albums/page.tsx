import { ProfileAlbumsPage } from "@/components/profile/profile-albums-page";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  return <ProfileAlbumsPage username={username} />;
}