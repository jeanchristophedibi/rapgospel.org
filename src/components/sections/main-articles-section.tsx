import Link from "next/link";
import type { Post } from "@/data/home-data";
import { ImageWithFallback } from "@/components/ui/image-with-fallback";

function truncate(str: string, length = 150) {
  if (!str) return "";
  if (str.length <= length) return str;
  return str.slice(0, length) + "...";
}

function formatArticleDate(value: string) {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export function MainArticlesSection({ posts }: { posts: Post[] }) {
  const mainPost = posts[0];
  const sidePosts = posts.slice(1, 4);
  if (!mainPost) return null;

  return (
    <section className="px-4 sm:px-8 py-12 md:py-24">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8 md:mb-12">
          <div className="animate-[rg-card-rise_700ms_ease-out_both]">
            <p className="text-[11px] uppercase tracking-[0.22em] text-stone-500">Editorial</p>
            <h2 className="mt-2 text-2xl md:text-3xl font-bold">Actualites du projet</h2>
          </div>
          <Link href="/articles" className="group animate-[rg-card-rise_780ms_ease-out_both] flex items-center gap-2 text-sm font-medium hover:text-primary transition-all duration-300 hover:-translate-y-0.5">
            Voir les articles
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 group-hover:translate-x-1 transition-transform"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg>
          </Link>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8">
            <article className="group cursor-pointer dark animate-[rg-card-rise_760ms_ease-out_both]">
              <Link href={`/articles/${mainPost.slug}`}>
                <div className="relative mb-6 aspect-[16/9] overflow-hidden rounded-[28px] border border-black/10 bg-black transition-all duration-300 group-hover:-translate-y-0.5 group-hover:border-black/15 group-hover:shadow-[0_22px_44px_-34px_rgba(0,0,0,0.35)]">
                  <ImageWithFallback src={mainPost.cover_url.large} alt={mainPost.title} width={1200} height={675} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent" />
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.16),transparent_34%)] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                  <div className="absolute bottom-0 left-0 p-6 md:p-8">
                    {mainPost.category && <span className="mb-4 inline-flex rounded-full border border-white/20 bg-black/35 px-3 py-1 text-sm font-medium text-white">{mainPost.category.name}</span>}
                    <h2 className="mb-2 text-2xl md:text-4xl font-bold leading-tight text-white transition-opacity duration-300 group-hover:opacity-90">{mainPost.title}</h2>
                    <p className="mb-4 hidden text-zinc-200 transition-colors duration-300 group-hover:text-white sm:block">{truncate(mainPost.excerpt, 180)}</p>
                    <p className="text-xs uppercase tracking-[0.18em] text-zinc-300">{formatArticleDate(mainPost.created_at)}</p>
                  </div>
                </div>
              </Link>
            </article>
          </div>
          <div className="lg:col-span-4 grid grid-cols-1 gap-8">
            {sidePosts.map((post, index) => (
              <Link key={post.id} href={`/articles/${post.slug}`}>
                <article
                  className="group flex cursor-pointer gap-4 rounded-[24px] border border-black/10 bg-white/80 p-4 shadow-[0_12px_40px_-32px_rgba(0,0,0,0.18)] backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-black/15 hover:shadow-[0_20px_38px_-30px_rgba(0,0,0,0.22)] dark:border-white/10 dark:bg-white/5 dark:shadow-[0_12px_40px_-32px_rgba(0,0,0,0.55)] dark:hover:shadow-[0_24px_44px_-32px_rgba(0,0,0,0.7)]"
                  style={{ animation: `rg-card-rise 720ms ease-out ${index * 90 + 140}ms both` }}
                >
                  <div className="relative h-24 w-24 flex-shrink-0 overflow-hidden rounded-[20px]">
                    <ImageWithFallback src={post.cover_url.medium} alt={post.title} width={320} height={320} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
                  </div>
                  <div className="min-w-0">
                    {post.category && <span className="inline-block text-primary text-sm font-medium">{post.category.name}</span>}
                    <h3 className="mt-1 line-clamp-2 text-lg font-bold transition-colors duration-300 group-hover:text-foreground/80">{post.title}</h3>
                    <span className="text-sm text-muted-foreground">{formatArticleDate(post.created_at)}</span>
                  </div>
                </article>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
