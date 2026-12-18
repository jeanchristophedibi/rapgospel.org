"use client";

import Image from "next/image";
import Link from "next/link";
import { NavbarSection } from "@/components/sections/navbar-section";
import { FooterSection } from "@/components/sections/footer-section";
import { usePreferences } from "@/components/ui/preferences-provider";
import { type SessionUser } from "@/lib/auth-constants";

type ArticleItem = {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  created_at: string;
  cover_url: { small: string; medium: string };
  category: { name: string };
  status: string;
  views: number;
};

const myArticles: ArticleItem[] = [];

const statusColors: Record<string, { dark: string; light: string }> = {
  published: { dark: "border-white/15 bg-white/8 text-zinc-300", light: "border-stone-300 bg-stone-100 text-stone-600" },
  draft: { dark: "border-yellow-500/25 bg-yellow-500/10 text-yellow-400", light: "border-yellow-400 bg-yellow-50 text-yellow-700" },
};

const canWrite = (role: string) => ["editor", "admin"].includes(role);

export function ArticlesMinePage({ user }: { user: SessionUser }) {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";

  const copy = locale === "fr"
    ? {
        back: "Demos",
        label: "Mes demos",
        title: "Mes demos",
        sub: "Retrouvez toutes vos demos publiées et vos brouillons de demonstration." ,
        write: "Créer une demo",
        stats: [
          { label: "Publiés", value: "2" },
          { label: "Brouillons", value: "1" },
          { label: "Vues totales", value: "5 020" },
        ],
        statusLabels: { published: "Publié", draft: "Brouillon" },
        views: "vues",
        edit: "Modifier",
        noAccess: "Vous n'avez pas les droits pour publier des demos.",
        noArticles: "Vous n'avez encore créé aucune demo.",
      }
    : {
        back: "Demos",
        label: "My demos",
        title: "My demos",
        sub: "All your published demos and draft demonstrations in one place.",
        write: "Create demo",
        stats: [
          { label: "Published", value: "2" },
          { label: "Drafts", value: "1" },
          { label: "Total views", value: "5,020" },
        ],
        statusLabels: { published: "Published", draft: "Draft" },
        views: "views",
        edit: "Edit",
        noAccess: "You do not have permission to publish demos.",
        noArticles: "You have not created any demos yet.",
      };

  const card = isDark
    ? "rounded-[1.75rem] border border-white/10 bg-zinc-950/85 p-6 md:p-8"
    : "rounded-[1.75rem] border border-stone-200 bg-white p-6 md:p-8";

  const innerCard = isDark
    ? "rounded-[1.25rem] border border-white/10 bg-black/35 p-4"
    : "rounded-[1.25rem] border border-stone-200 bg-stone-50 p-4";

  const subLabel = isDark
    ? "text-xs uppercase tracking-[0.18em] text-zinc-500"
    : "text-xs uppercase tracking-[0.18em] text-stone-400";

  const muted = isDark ? "text-zinc-400" : "text-stone-500";
  const mutedSm = isDark ? "text-zinc-500" : "text-stone-400";

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString(locale === "fr" ? "fr-FR" : "en-US", { month: "long", day: "numeric", year: "numeric" });

  return (
    <main className={isDark ? "min-h-screen bg-black pb-24 text-white" : "min-h-screen bg-stone-100 pb-24 text-stone-950"}>
      <NavbarSection />

      <section className="px-4 py-10 sm:px-8">
        <div className="mx-auto max-w-4xl space-y-6">

          {/* Back */}
          <Link href="/articles" className={`inline-flex items-center gap-1.5 text-sm transition ${isDark ? "text-zinc-400 hover:text-white" : "text-stone-500 hover:text-stone-950"}`}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-3.5 w-3.5"><path d="m15 18-6-6 6-6" /></svg>
            {copy.back}
          </Link>

          {/* Header */}
          <div className={card}>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className={`text-xs uppercase tracking-[0.2em] ${mutedSm}`}>{copy.label}</p>
                <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">{copy.title}</h1>
                <p className={`mt-2 text-sm ${muted}`}>{copy.sub}</p>
                <p className={`mt-4 text-xs ${mutedSm}`}>@{user.name} · {user.role}</p>
              </div>
              {canWrite(user.role) && (
                <Link
                  href="/articles/new"
                  className={isDark
                    ? "w-full shrink-0 rounded-xl bg-white px-5 py-3 text-center text-sm font-semibold text-black transition hover:bg-zinc-200 sm:w-auto"
                    : "w-full shrink-0 rounded-xl bg-stone-950 px-5 py-3 text-center text-sm font-semibold text-white transition hover:bg-stone-800 sm:w-auto"}
                >
                  {copy.write}
                </Link>
              )}
            </div>

            {!canWrite(user.role) && (
              <p className={`mt-4 rounded-xl border px-4 py-3 text-sm ${isDark ? "border-white/10 text-zinc-500" : "border-stone-200 text-stone-400"}`}>
                {copy.noAccess}
              </p>
            )}
          </div>

          {canWrite(user.role) && (
            <>
              {/* Stats */}
              <div className="grid gap-4 sm:grid-cols-3">
                {copy.stats.map((s) => (
                  <div key={s.label} className={innerCard}>
                    <p className={subLabel}>{s.label}</p>
                    <p className="mt-3 text-3xl font-black tracking-tight">{s.value}</p>
                  </div>
                ))}
              </div>

              {/* Articles list */}
              <div className={card}>
                <p className={subLabel}>Demos</p>
                <h2 className="mt-2 text-xl font-black tracking-tight">{copy.title}</h2>

                <div className="mt-6 space-y-4">
                  {myArticles.length === 0 ? (
                    <p className={`py-8 text-center text-sm ${muted}`}>{copy.noArticles}</p>
                  ) : (
                    myArticles.map((article) => {
                      const sc = statusColors[article.status];
                      return (
                        <div
                          key={article.id}
                          className={`flex flex-col gap-4 rounded-2xl ${isDark ? "border border-white/10 bg-black/35 p-4" : "border border-stone-200 bg-stone-50 p-4"} sm:flex-row`}
                        >
                          {/* Cover thumbnail */}
                          <div className="relative h-28 w-full shrink-0 overflow-hidden rounded-xl sm:h-16 sm:w-16">
                            <Image src={article.cover_url.small} alt={article.title} fill className="object-cover" />
                          </div>

                          {/* Info */}
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              {article.category && (
                                <span className={`text-[10px] font-semibold uppercase tracking-widest ${mutedSm}`}>
                                  {article.category.name}
                                </span>
                              )}
                              <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${isDark ? sc.dark : sc.light}`}>
                                {copy.statusLabels[article.status as keyof typeof copy.statusLabels]}
                              </span>
                            </div>
                            <p className="mt-1 truncate text-sm font-bold">{article.title}</p>
                            <p className={`mt-0.5 truncate text-xs ${mutedSm}`}>
                              {formatDate(article.created_at)}
                              {article.status === "published" && ` · ${article.views.toLocaleString("en-US")} ${copy.views}`}
                            </p>
                          </div>

                          {/* Actions */}
                          <div className="flex shrink-0 flex-row items-center justify-between gap-2 sm:flex-col sm:items-end sm:justify-between">
                            <Link
                              href={`/articles/${article.slug}`}
                              className={`text-xs font-semibold transition ${isDark ? "text-zinc-400 hover:text-white" : "text-stone-500 hover:text-stone-950"}`}
                            >
                              {article.status === "published" ? (locale === "fr" ? "Voir" : "View") : copy.edit}
                            </Link>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </>
          )}

        </div>
      </section>

      <FooterSection />
    </main>
  );
}
