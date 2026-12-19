import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TrackDetailPage } from "@/components/tracks/track-detail-page";
import { mapArtistDetail } from "@/lib/api/artists";
import { mapTrackDetailItem, mapTrackListItem } from "@/lib/api/tracks";
import { getPublicJson } from "@/lib/catalog";

async function loadTrack(slug: string) {
  const { status, data } = await getPublicJson(`/tracks/${encodeURIComponent(slug)}`);
  if (!data) return { status, track: null, relatedTracks: [] };
  return {
    status,
    track: mapTrackDetailItem(data.track ?? data.data ?? data),
    relatedTracks: (Array.isArray(data.related_tracks) ? data.related_tracks : []).map(mapTrackListItem),
  };
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const { track } = await loadTrack(slug);
  if (!track) return { title: "Titre" };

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
  const { status, track, relatedTracks } = await loadTrack(slug);
  // Only a definite 404 is "not found"; an API outage keeps the page's own loading and error state.
  if (status === 404) notFound();
  const artist = track?.user.username ? (await getPublicJson(`/artists/${encodeURIComponent(track.user.username)}`)).data : null;

  // key: going from one track to another starts from the new track's data, not the previous state.
  return <TrackDetailPage key={slug} slug={slug} track={track ?? undefined} relatedTracks={relatedTracks} initialArtist={artist ? mapArtistDetail(artist) : undefined} />;
}
