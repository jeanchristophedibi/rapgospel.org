import { ProfileFollowersPage } from "@/components/profile/profile-followers-page";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  return <ProfileFollowersPage username={username} />;
}