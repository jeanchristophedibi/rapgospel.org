import { redirect } from "next/navigation";
import { SmartLinkNotFoundPage } from "@/components/dashboard/smart-link-public-page";
import { fetchPublicSmartLinkRedirect } from "@/lib/api/smart-links";

export const dynamic = "force-dynamic";

export default async function Page({
  params,
}: {
  params: Promise<{ username: string; slug: string; linkId: string }>;
}) {
  const { username, slug, linkId } = await params;
  const result = await fetchPublicSmartLinkRedirect(username, slug, linkId);

  if (!result.ok) {
    return <SmartLinkNotFoundPage message={result.error} />;
  }

  redirect(result.link.url);
}
