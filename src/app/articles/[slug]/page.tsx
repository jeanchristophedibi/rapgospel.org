import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleDetailPage } from "@/components/articles/article-detail-page";
import { mapArticle } from "@/lib/api/articles";
import { getPublicJson } from "@/lib/catalog";
import { SITE_NAME } from "@/lib/site";

export const dynamic = "force-dynamic";

const loadArticle = (slug: string) => getPublicJson(`/articles/${encodeURIComponent(slug)}`);

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { data } = await loadArticle((await params).slug);
  if (!data) return { title: "Article" };

  const article = mapArticle(data.article ?? data.data ?? data);
  const title = article.title;
  const description = article.excerpt || `${title}, à lire sur rapgospel.org.`;
  const url = `/articles/${encodeURIComponent(article.slug)}`;
  const image = article.cover_url.large;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { siteName: SITE_NAME, locale: "fr_FR", title, description, type: "article", url, images: image ? [image] : undefined },
    twitter: { card: image ? "summary_large_image" : "summary", title, description },
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  // Only a definite 404 is "not found"; an API outage keeps the page's own error state.
  if ((await loadArticle(slug)).status === 404) notFound();

  return <ArticleDetailPage slug={slug} />;
}
