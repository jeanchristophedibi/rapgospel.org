import { ReleaseDetailPage } from "@/components/releases/release-detail-page";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  return <ReleaseDetailPage slug={slug} />;
}