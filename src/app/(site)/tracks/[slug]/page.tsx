import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/system/json-ld";
import { lireArtiste, lireSortie, lireTitre } from "@/components/site/donnees";
import { FicheTitre } from "@/components/site/fiche-titre";
import { langue } from "@/components/site/langue";
import { mapTrackDetailItem } from "@/lib/api/tracks";
import { getPublicJson } from "@/lib/catalog";
import { publicDescription, trackJsonLd } from "@/lib/json-ld";
import { de } from "@/lib/artist-name";
import { SITE_NAME, SITE_URL } from "@/lib/site";

async function loadTrack(slug: string) {
  const { status, data } = await getPublicJson(`/tracks/${encodeURIComponent(slug)}`);
  if (!data) return { status, track: null };
  const track = data.track ?? data.data ?? data;
  return {
    status,
    track: mapTrackDetailItem(track),
    releaseDate: (track as { release_date?: unknown }).release_date, // `createdAt` falls back to the day it was added here
  };
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const { track } = await loadTrack(slug);
  if (!track) return { title: "Titre" };

  const artist = track.user.full_name || track.user.name || track.user.username;
  const title = artist ? `${track.title} · ${artist}` : track.title;
  const description = publicDescription(track.description) ?? `${track.title}${artist ? `, ${de(artist)}` : ""} : sortie, projet, invités et où l\u2019écouter.`;
  const image = track.cover_url.large;

  return {
    title,
    description,
    alternates: { canonical: `/tracks/${slug}` },
    openGraph: { siteName: SITE_NAME, locale: "fr_FR", title, description, type: "music.song", url: `/tracks/${slug}`, images: image ? [image] : undefined },
    twitter: { card: image ? "summary_large_image" : "summary", title, description },
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [{ t, locale }, lu, pour] = await Promise.all([langue(), lireTitre(slug), loadTrack(slug)]);
  // Seul un vrai 404 est « introuvable ».
  if (lu === null) notFound();
  if (!lu) throw new Error("Catalogue injoignable");
  const x = lu.titre;
  // Le projet du titre : retrouvé par son nom dans les sorties de l'artiste, pour donner le lien et le numéro de piste.
  const fiche = x.sortie ? await lireArtiste(x.artiste) : undefined;
  const sortie = fiche?.sorties.find((s) => s.titre === x.sortie);
  const disque = sortie ? await lireSortie(sortie.slug) : undefined;
  const rang = disque ? disque.titres.findIndex((y) => y.slug === slug) : -1;
  const suite = disque ? disque.titres.filter((y) => y.slug !== slug) : lu.autres.filter((y) => y.artiste === x.artiste).slice(0, 6);
  return (
    <>
      {pour.track?.kind === "track" ? <JsonLd data={trackJsonLd(SITE_URL, pour.track, pour.releaseDate)} /> : null}
      <FicheTitre x={x} mot={lu.mot} youtube={lu.youtube} spotify={lu.spotify} sortie={sortie} piste={rang >= 0 && disque ? [rang + 1, disque.titres.length] : undefined} suite={suite} t={t} locale={locale} />
    </>
  );
}
