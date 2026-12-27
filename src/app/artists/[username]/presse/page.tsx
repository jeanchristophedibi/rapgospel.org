import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PressKit, readPressKit } from "@/components/artists/press-kit";
import { getPublicJson } from "@/lib/catalog";
import { publicDescription } from "@/lib/json-ld";
import { SITE_NAME } from "@/lib/site";

// The artist's press kit: their public profile, laid out to be printed or saved as a PDF from the browser.
export async function generateMetadata({ params }: { params: Promise<{ username: string }> }): Promise<Metadata> {
  const { username } = await params;
  const { data } = await getPublicJson(`/artists/${encodeURIComponent(username)}/press`);
  if (!data) return { title: "Dossier de presse" };
  const kit = readPressKit(data);
  const title = `${kit.name} · Dossier de presse`;
  const description = publicDescription(kit.bio) ?? `La présentation de ${kit.name}, artiste rap gospel sur rapgospel.org.`;
  return {
    title,
    description,
    alternates: { canonical: `/artists/${username}/presse` },
    robots: kit.indexable ? undefined : { index: false, follow: false },
    openGraph: { siteName: SITE_NAME, locale: "fr_FR", title, description, type: "profile", url: `/artists/${username}/presse`, images: kit.photo ? [kit.photo] : undefined },
    twitter: { card: kit.photo ? "summary_large_image" : "summary", title, description },
  };
}

export default async function Page({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const { status, data } = await getPublicJson(`/artists/${encodeURIComponent(username)}/press`);
  if (status === 404) notFound();
  if (!data) throw new Error("press kit unavailable"); // the API is down: the error page offers to try again
  return <PressKit kit={readPressKit(data)} username={username} />;
}
