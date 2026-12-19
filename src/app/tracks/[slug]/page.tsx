import type { Metadata } from "next";
import { TrackDetailPage } from "@/components/tracks/track-detail-page";
import { fetchTrackDetail } from "@/lib/api/tracks";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const result = await fetchTrackDetail(slug);
  if (!result.ok) return { title: "Titre" };

  const { track } = result;
  const artist = track.user.full_name || track.user.name || track.user.username;
  const title = artist ? `${track.title} · ${artist}` : track.title;
  const description = track.description || `Écoute ${track.title}${artist ? ` de ${artist}` : ""} sur rapgospel.org.`;
  const image = track.cover_url.large;

  return {
    title,
    description,
    alternates: { canonical: `/tracks/${slug}` },
    openGraph: { title, description, type: "music.song", url: `/tracks/${slug}`, images: image ? [image] : undefined },
    twitter: { card: image ? "summary_large_image" : "summary", title, description },
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <TrackDetailPage slug={slug} />;
}
