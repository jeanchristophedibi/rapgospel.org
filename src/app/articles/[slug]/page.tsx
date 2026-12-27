import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleDetailPage } from "@/components/articles/article-detail-page";
import { JsonLd } from "@/components/system/json-ld";
import { mapArticleDetail } from "@/lib/api/articles";
import { getPublicJson } from "@/lib/catalog";
import { articleJsonLd, publicDescription } from "@/lib/json-ld";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const dynamic = "force-dynamic";

async function loadArticle(slug: string) {
  const { status, data } = await getPublicJson(`/articles/${encodeURIComponent(slug)}`);
  return { status, loaded: data ? mapArticleDetail(data) : undefined };
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { loaded } = await loadArticle((await params).slug);
  if (!loaded) return { title: "Article" };

  const { article } = loaded;
  const title = article.title;
  const description = publicDescription(article.excerpt) ?? `${title}, à lire sur rapgospel.org.`;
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
  const { status, loaded } = await loadArticle(slug);
  // Only a definite 404 is "not found"; an API outage keeps the page's own error state.
  if (status === 404) notFound();

  return (
    <>
      {loaded ? <JsonLd data={articleJsonLd(SITE_URL, loaded.article)} /> : null}
      <ArticleDetailPage key={slug} slug={slug} initial={loaded} />
    </>
  );
}
