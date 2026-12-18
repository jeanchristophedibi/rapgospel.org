import { ProfileTracksPage } from "@/components/profile/profile-tracks-page";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  return <ProfileTracksPage username={username} />;
}