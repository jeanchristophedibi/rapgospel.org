"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { NavbarSection } from "@/components/sections/navbar-section";
import { FooterSection } from "@/components/sections/footer-section";
import { ImageWithFallback } from "@/components/ui/image-with-fallback";
import { usePreferences } from "@/components/ui/preferences-provider";
import { fetchArticles, type ArticleListItem } from "@/lib/api/articles";

const categories = ["All", "Demo", "Workflow", "Showcase", "Use case", "Release note"];

/** `initialItems` come from the server; without them the page loads the list itself. */
export function ArticlesPage({ initialItems }: { initialItems?: ArticleListItem[] }) {
  const { theme, locale } = usePreferences();
  const [articles, setArticles] = useState<ArticleListItem[]>(initialItems ?? []);
  const [loading, setLoading] = useState(!initialItems);

  useEffect(() => {
    if (initialItems) return;
    fetchArticles().then(({ articles: data }) => {
      setArticles(data);
      setLoading(false);
    });
  }, [initialItems]);
  const isDark = theme === "dark";

  const copy = locale === "fr"
    ? { title: "Demos", sub: "Parcours, cas d'usage et demonstrations des expériences RapGospel.", all: "Tout", readMore: "Voir la demo", by: "par" }
    : { title: "Demos", sub: "Flows, use cases, and product demonstrations for RapGospel experiences.", all: "All", readMore: "View demo", by: "by" };

  const muted = isDark ? "text-zinc-400" : "text-stone-500";
  const mutedSm = isDark ? "text-zinc-500" : "text-stone-400";

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString(locale === "fr" ? "fr-FR" : "en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }); // UTC: same day on the server and in every browser

  const featured = articles[0];
  const rest = articles.slice(1);

  return (
    <main className={isDark ? "min-h-screen bg-black text-white" : "min-h-screen bg-stone-100 text-stone-950"}>
      <NavbarSection />

      <section className="px-4 py-12 sm:px-8">
        <div className="mx-auto max-w-6xl space-y-8">

          {/* Header */}
          <div className="animate-[rg-card-rise_720ms_ease-out_both]">
            <p className={`text-xs uppercase tracking-[0.2em] ${mutedSm}`}>rapgospel.org</p>
            <h1 className="mt-2 text-5xl font-black tracking-tight md:text-6xl">{copy.title}</h1>
            <p className={`mt-3 max-w-xl text-sm leading-7 ${muted}`}>{copy.sub}</p>
          </div>

          {/* Category filters */}
          <div className="flex flex-wrap gap-2 animate-[rg-card-rise_820ms_ease-out_both]">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={cat === "All"
                  ? (isDark ? "rounded-full border border-white/30 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.15em] text-white" : "rounded-full border border-stone-500 bg-stone-950 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.15em] text-white")
                  : (isDark ? "rounded-full border border-white/10 px-4 py-1.5 text-xs uppercase tracking-[0.15em] text-zinc-400 transition hover:border-white/25 hover:text-white" : "rounded-full border border-stone-200 px-4 py-1.5 text-xs uppercase tracking-[0.15em] text-stone-500 transition hover:border-stone-400 hover:text-stone-950")}
              >
                {cat}
              </button>
            ))}
          </div>

          {loading && (
            <div className={`h-72 animate-pulse rounded-3xl ${isDark ? "bg-zinc-900" : "bg-stone-200"}`} />
          )}

          {/* Featured */}
          {!loading && featured && <Link
            href={`/articles/${featured.slug}`}
            className={`group block overflow-hidden rounded-3xl border transition-all duration-500 animate-[rg-card-rise_860ms_ease-out_both] ${isDark ? "border-white/10 hover:-translate-y-1.5 hover:border-white/20 hover:shadow-[0_30px_70px_-42px_rgba(0,0,0,0.85)]" : "border-stone-200 hover:-translate-y-1.5 hover:border-stone-400 hover:shadow-[0_30px_70px_-42px_rgba(0,0,0,0.22)]"}`}
          >
            <div className="grid lg:grid-cols-2">
              <div className="relative aspect-video lg:aspect-auto lg:min-h-72">
                <ImageWithFallback src={featured.cover_url.medium} alt={featured.title} fill className="object-cover transition-transform duration-700 group-hover:scale-110" />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.2),transparent_34%)] opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
              </div>
              <div className={`flex flex-col justify-center p-7 md:p-10 ${isDark ? "bg-zinc-950/85" : "bg-white"}`}>
                <div className="flex items-center gap-2">
                  {featured.category && (
                    <span className={`rounded-full border px-3 py-1 text-[10px] font-semibold uppercase tracking-widest ${isDark ? "border-white/15 text-zinc-400" : "border-stone-300 text-stone-500"}`}>
                      {featured.category.name}
                    </span>
                  )}
                  <span className={`text-xs ${mutedSm}`}>{formatDate(featured.created_at)}</span>
                </div>
                <h2 className="mt-4 text-2xl font-black leading-snug tracking-tight transition-all duration-300 group-hover:-translate-y-0.5 group-hover:opacity-90 md:text-3xl">
                  {featured.title}
                </h2>
                <p className={`mt-3 text-sm leading-7 ${muted}`}>{featured.excerpt}</p>
                <p className={`mt-5 text-xs ${mutedSm}`}>{copy.by} @{featured.author.username}</p>
              </div>
            </div>
          </Link>}

          {/* Grid */}
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((post, index) => (
              <Link
                key={post.id}
                href={`/articles/${post.slug}`}
                className={`group overflow-hidden rounded-[1.75rem] border transition-all duration-300 ${isDark ? "border-white/10 bg-zinc-950/85 hover:-translate-y-1.5 hover:border-white/20 hover:shadow-[0_28px_60px_-38px_rgba(0,0,0,0.85)]" : "border-stone-200 bg-white hover:-translate-y-1.5 hover:border-stone-400 hover:shadow-[0_28px_60px_-38px_rgba(0,0,0,0.18)]"}`}
                style={{ animation: `rg-card-rise 760ms ease-out ${index * 80}ms both` }}
              >
                <div className="relative aspect-video overflow-hidden">
                  <ImageWithFallback src={post.cover_url.medium} alt={post.title} fill className="object-cover transition duration-700 group-hover:scale-110" />
                </div>
                <div className="p-5">
                  <div className="flex items-center gap-2">
                    {post.category && (
                      <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-widest ${isDark ? "border-white/10 text-zinc-500" : "border-stone-200 text-stone-400"}`}>
                        {post.category.name}
                      </span>
                    )}
                    <span className={`text-[10px] ${mutedSm}`}>{formatDate(post.created_at)}</span>
                  </div>
                  <h3 className="mt-3 text-base font-bold leading-snug transition-all duration-300 group-hover:text-primary">{post.title}</h3>
                  <p className={`mt-2 text-xs leading-6 ${muted}`}>{post.excerpt}</p>
                  <p className={`mt-4 text-xs ${mutedSm}`}>{copy.by} @{post.author.username}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <FooterSection />
    </main>
  );
}
