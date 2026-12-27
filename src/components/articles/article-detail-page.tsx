"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { NavbarSection } from "@/components/sections/navbar-section";
import { FooterSection } from "@/components/sections/footer-section";
import { usePreferences } from "@/components/ui/preferences-provider";
import { ImageWithFallback } from "@/components/ui/image-with-fallback";
import { fetchArticleDetail, type ArticleDetail, type ArticleListItem } from "@/lib/api/articles";


/** `initial` comes from the server; without it the page loads the article itself. */
export function ArticleDetailPage({ slug, initial }: { slug: string; initial?: { article: ArticleDetail; related: ArticleListItem[] } }) {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";
  const [post, setPost] = useState<ArticleDetail | null>(initial?.article ?? null);
  const [related, setRelated] = useState<ArticleListItem[]>(initial?.related ?? []);
  const [loading, setLoading] = useState(!initial);

  useEffect(() => {
    if (initial) return;
    fetchArticleDetail(slug).then((result) => {
      if (result.ok) {
        setPost(result.article);
        setRelated(result.related);
      }
      setLoading(false);
    });
  }, [slug, initial]);

  const copy = locale === "fr"
    ? { back: "Demos", by: "par", readMore: "Voir aussi", readMoreSub: "D'autres demos produit qui peuvent vous aider à comprendre l'application." }
    : { back: "Demos", by: "by", readMore: "View more", readMoreSub: "More product demos that help explain the application." };

  const muted = isDark ? "text-zinc-400" : "text-stone-500";
  const mutedSm = isDark ? "text-zinc-500" : "text-stone-400";

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString(locale === "fr" ? "fr-FR" : "en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }); // UTC: same day on the server and in every browser

  // Render simple markdown-like body (headers + paragraphs)
  const renderBody = (text: string) =>
    text.split("\n\n").map((block, i) => {
      if (block.startsWith("## ")) {
        return (
          <h2 key={i} className="mt-10 text-xl font-black tracking-tight">
            {block.slice(3)}
          </h2>
        );
      }
      return (
        <p key={i} className={`mt-5 text-sm leading-8 ${muted}`}>
          {block}
        </p>
      );
    });

  if (loading) {
    return (
      <main className={isDark ? "min-h-screen bg-black text-white" : "min-h-screen bg-stone-100 text-stone-950"}>
        <NavbarSection />
        <div className="px-4 py-10 sm:px-8">
          <div className="mx-auto max-w-3xl space-y-6">
            <div className={`h-6 w-24 animate-pulse rounded ${isDark ? "bg-zinc-900" : "bg-stone-200"}`} />
            <div className={`h-12 w-3/4 animate-pulse rounded ${isDark ? "bg-zinc-900" : "bg-stone-200"}`} />
            <div className={`aspect-video w-full animate-pulse rounded-3xl ${isDark ? "bg-zinc-900" : "bg-stone-200"}`} />
          </div>
        </div>
        <FooterSection />
      </main>
    );
  }

  if (!post) {
    return (
      <main className={isDark ? "min-h-screen bg-black text-white" : "min-h-screen bg-stone-100 text-stone-950"}>
        <NavbarSection />
        <div className="px-4 py-10 sm:px-8">
          <div className="mx-auto max-w-3xl">
            <Link href="/articles" className={`inline-flex items-center gap-1.5 text-sm transition ${isDark ? "text-zinc-400 hover:text-white" : "text-stone-500 hover:text-stone-950"}`}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-3.5 w-3.5"><path d="m15 18-6-6 6-6" /></svg>
              {copy.back}
            </Link>
            <p className={`mt-8 text-sm ${muted}`}>{locale === "fr" ? "Article introuvable." : "Article not found."}</p>
          </div>
        </div>
        <FooterSection />
      </main>
    );
  }

  return (
    <main className={isDark ? "min-h-screen bg-black text-white" : "min-h-screen bg-stone-100 text-stone-950"}>
      <NavbarSection />

      <article className="px-4 py-10 sm:px-8">
        <div className="mx-auto max-w-3xl space-y-8">

          {/* Back */}
          <Link href="/articles" className={`inline-flex items-center gap-1.5 text-sm transition ${isDark ? "text-zinc-400 hover:text-white" : "text-stone-500 hover:text-stone-950"}`}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-3.5 w-3.5"><path d="m15 18-6-6 6-6" /></svg>
            {copy.back}
          </Link>

          {/* Hero */}
          <header>
            <div className="flex flex-wrap items-center gap-2">
              {post.category && (
                <span className={`rounded-full border px-3 py-1 text-[10px] font-semibold uppercase tracking-widest ${isDark ? "border-white/15 text-zinc-400" : "border-stone-300 text-stone-500"}`}>
                  {post.category.name}
                </span>
              )}
              <span className={`text-xs ${mutedSm}`}>{formatDate(post.created_at)}</span>
            </div>
            <h1 className="mt-4 text-3xl font-black leading-tight tracking-tight sm:text-4xl md:text-5xl">
              {post.title}
            </h1>
            <p className={`mt-4 text-base leading-8 ${muted}`}>{post.excerpt}</p>

            {/* Author */}
            <div className="mt-6 flex items-center gap-3">
              <div className="relative h-9 w-9 overflow-hidden rounded-full">
                <ImageWithFallback src={post.author.avatar_url.small} alt={post.author.username} fill className="object-cover" />
              </div>
              <p className={`text-sm ${muted}`}>{copy.by} <span className="font-semibold">@{post.author.username}</span></p>
            </div>
          </header>

          {/* Cover */}
          <div className="relative aspect-video w-full overflow-hidden rounded-3xl">
            <ImageWithFallback src={post.cover_url.large} alt={post.title} fill className="object-cover" />
          </div>

          {/* Body */}
          <div className={`rounded-[1.75rem] border p-6 md:p-10 ${isDark ? "border-white/10 bg-zinc-950/85" : "border-stone-200 bg-white"}`}>
            {renderBody(post.content)}
          </div>

          {/* Author card */}
          <div className={`flex flex-col items-start gap-4 rounded-[1.75rem] border p-6 sm:flex-row sm:items-center ${isDark ? "border-white/10 bg-zinc-950/85" : "border-stone-200 bg-white"}`}>
            <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full">
              <ImageWithFallback src={post.author.avatar_url.small} alt={post.author.username} fill className="object-cover" />
            </div>
            <div>
              <p className="text-sm font-bold">@{post.author.username}</p>
              <p className={`mt-0.5 text-xs ${mutedSm}`}>{locale === "fr" ? "Demo RapGospel" : "RapGospel demo"}</p>
            </div>
          </div>
        </div>

        {/* Related articles */}
        {related.length > 0 && (
          <div className="mx-auto mt-16 max-w-6xl">
            <p className={`text-xs uppercase tracking-[0.2em] ${mutedSm}`}>{copy.readMore}</p>
            <p className={`mt-1 text-sm ${muted}`}>{copy.readMoreSub}</p>

            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => (
                <Link
                  key={p.id}
                  href={`/articles/${p.slug}`}
                  className={`group overflow-hidden rounded-[1.75rem] border transition ${isDark ? "border-white/10 bg-zinc-950/85 hover:border-white/20" : "border-stone-200 bg-white hover:border-stone-400"}`}
                >
                  <div className="relative aspect-video overflow-hidden">
                    <ImageWithFallback src={p.cover_url.medium} alt={p.title} fill className="object-cover transition duration-300 group-hover:scale-105" />
                  </div>
                  <div className="p-5">
                    <div className="flex items-center gap-2">
                      {p.category && (
                        <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-widest ${isDark ? "border-white/10 text-zinc-500" : "border-stone-200 text-stone-400"}`}>
                          {p.category.name}
                        </span>
                      )}
                      <span className={`text-[10px] ${mutedSm}`}>{formatDate(p.created_at)}</span>
                    </div>
                    <h3 className="mt-3 text-base font-bold leading-snug transition group-hover:opacity-80">{p.title}</h3>
                    <p className={`mt-2 text-xs leading-6 ${muted}`}>{p.excerpt}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </article>

      <FooterSection />
    </main>
  );
}
