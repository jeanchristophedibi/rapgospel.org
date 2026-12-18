import { ProfilePressKitPage } from "@/components/profile/profile-press-kit-page";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  return <ProfilePressKitPage username={username} />;
}