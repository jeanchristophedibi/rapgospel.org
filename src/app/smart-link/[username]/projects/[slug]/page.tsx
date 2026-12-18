import type { Metadata } from "next";
import { SmartLinkNotFoundPage, SmartLinkPublicPage } from "@/components/dashboard/smart-link-public-page";
import { fetchPublicSmartLinkDetail } from "@/lib/api/smart-links";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string; slug: string }>;
}): Promise<Metadata> {
  const { username, slug } = await params;
  const result = await fetchPublicSmartLinkDetail(username, slug);

  if (!result.ok) {
    return {
      title: "Smart Link",
    };
  }

  return {
    title: `${result.smartLink.title} | Smart Link`,
    description: result.smartLink.description || `Toutes les destinations de ${result.smartLink.title} sur une seule page.`,
    alternates: {
      canonical: result.smartLink.publicUrl,
    },
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ username: string; slug: string }>;
}) {
  const { username, slug } = await params;
  const result = await fetchPublicSmartLinkDetail(username, slug);

  if (!result.ok) {
    return <SmartLinkNotFoundPage message={result.error} />;
  }

  return <SmartLinkPublicPage project={result.smartLink} />;
}
