import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SnippetPage } from "@/components/tracks/snippet-page";
import { toSnippet } from "@/lib/api/snippet";
import { de } from "@/lib/artist-name";
import { getPublicJson } from "@/lib/catalog";
import { SITE_NAME } from "@/lib/site";

// The API counts each read as one opening of the snippet: `getPublicJson` reads it once for the metadata and the page.
const load = async (slug: string) => {
  const { status, data } = await getPublicJson(`/tracks/${encodeURIComponent(slug)}/snippet`);
  return { status, snippet: toSnippet(data) };
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const { snippet } = await load(slug);
  if (!snippet) return { title: "Extrait" };

  const title = `${snippet.title} · ${snippet.artist} (extrait)`;
  const description = `Écoute ${snippet.seconds} secondes ${de(snippet.title)} ${de(snippet.artist)}, puis le titre en entier sur rapgospel.org.`;
  return {
    title,
    description,
    alternates: { canonical: `/tracks/${slug}` }, // search engines keep the title's page, not its snippet
    openGraph: { siteName: SITE_NAME, locale: "fr_FR", title, description, type: "music.song", url: `/tracks/${slug}/extrait`, images: snippet.cover ? [snippet.cover] : undefined },
    twitter: { card: snippet.cover ? "summary_large_image" : "summary", title, description },
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { status, snippet } = await load(slug);
  // A private or deleted title, or one without a snippet, answers 404; an API outage is an error, not a missing page.
  if (status === 404) notFound();
  if (!snippet) throw new Error("L’extrait n’a pas pu être chargé.");
  return <SnippetPage slug={slug} snippet={snippet} />;
}
