import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { lireSortie, toutesLesSorties } from "@/components/site/donnees";
import { FicheSortie } from "@/components/site/fiche-sortie";
import { langue } from "@/components/site/langue";
import { JsonLd } from "@/components/system/json-ld";
import { mapPlaylistDetail } from "@/lib/api/playlists";
import { getPublicJson } from "@/lib/catalog";
import { collectionMetadata } from "@/lib/collection-metadata";
import { albumJsonLd } from "@/lib/json-ld";
import { SITE_URL } from "@/lib/site";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  return collectionMetadata("releases", (await params).slug);
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [{ t, locale }, lue, brut, sorties] = await Promise.all([langue(), lireSortie(slug, "releases"), getPublicJson(`/releases/${encodeURIComponent(slug)}`), toutesLesSorties()]);
  // Seul un vrai 404 est « introuvable ». Si l'API ne répond pas, on le dit sans faire disparaître la page des moteurs de recherche.
  if (lue === null) notFound();
  if (!lue) throw new Error("Catalogue injoignable");
  return (
    <>
      {brut.data ? <JsonLd data={albumJsonLd(SITE_URL, mapPlaylistDetail(brut.data))} /> : null}
      <FicheSortie s={lue.sortie} titres={lue.titres} autres={sorties.filter((o) => o.slug !== slug && o.genre !== "single").slice(0, 6)} t={t} locale={locale} />
    </>
  );
}
