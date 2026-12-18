import { ProfileOverviewPage } from "@/components/profile/profile-overview-page";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  return <ProfileOverviewPage username={username} />;
}