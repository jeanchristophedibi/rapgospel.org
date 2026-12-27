import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/system/json-ld";
import { TrackDetailPage } from "@/components/tracks/track-detail-page";
import { mapArtistDetail } from "@/lib/api/artists";
import { mapTrackDetailItem, mapTrackListItem } from "@/lib/api/tracks";
import { getPublicJson } from "@/lib/catalog";
import { publicDescription, trackJsonLd } from "@/lib/json-ld";
import { SITE_NAME, SITE_URL } from "@/lib/site";

async function loadTrack(slug: string) {
  const { status, data } = await getPublicJson(`/tracks/${encodeURIComponent(slug)}`);
  if (!data) return { status, track: null, relatedTracks: [] };
  const track = data.track ?? data.data ?? data;
  return {
    status,
    track: mapTrackDetailItem(track),
    releaseDate: (track as { release_date?: unknown }).release_date, // `createdAt` falls back to the day it was added here
    relatedTracks: (Array.isArray(data.related_tracks) ? data.related_tracks : []).map(mapTrackListItem),
  };
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const { track } = await loadTrack(slug);
  if (!track) return { title: "Titre" };

  const artist = track.user.full_name || track.user.name || track.user.username;
  const title = artist ? `${track.title} · ${artist}` : track.title;
  const description = publicDescription(track.description) ?? `Écoute ${track.title}${artist ? ` de ${artist}` : ""} sur rapgospel.org.`;
  const image = track.cover_url.large;

  return {
    title,
    description,
    alternates: { canonical: `/tracks/${slug}` },
    openGraph: { siteName: SITE_NAME, locale: "fr_FR", title, description, type: "music.song", url: `/tracks/${slug}`, images: image ? [image] : undefined },
    twitter: { card: image ? "summary_large_image" : "summary", title, description },
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { status, track, relatedTracks, releaseDate } = await loadTrack(slug);
  // Only a definite 404 is "not found"; an API outage keeps the page's own loading and error state.
  if (status === 404) notFound();
  const artist = track?.user.username ? (await getPublicJson(`/artists/${encodeURIComponent(track.user.username)}`)).data : null;

  // key: going from one track to another starts from the new track's data, not the previous state.
  return (
    <>
      {track?.kind === "track" ? <JsonLd data={trackJsonLd(SITE_URL, track, releaseDate)} /> : null}
      <TrackDetailPage key={slug} slug={slug} track={track ?? undefined} relatedTracks={relatedTracks} initialArtist={artist ? mapArtistDetail(artist) : undefined} />
    </>
  );
}
