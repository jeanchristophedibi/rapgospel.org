import { ProfileLinksPage } from "@/components/profile/profile-links-page";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  return <ProfileLinksPage username={username} />;
}