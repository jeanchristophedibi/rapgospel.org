import { ProfileArticlesPage } from "@/components/profile/profile-articles-page";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  return <ProfileArticlesPage username={username} />;
}