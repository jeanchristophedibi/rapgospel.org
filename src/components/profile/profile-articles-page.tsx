"use client";

import Link from "next/link";
import { ProfileShell } from "@/components/profile/profile-shell";
import { usePreferences } from "@/components/ui/preferences-provider";
export function ProfileArticlesPage({ username }: { username: string }) {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";

  const copy = locale === "fr"
    ? { title: "Articles", empty: "Aucun article publié." }
    : { title: "Articles", empty: "No articles yet." };

  const card = isDark ? "rounded-[1.5rem] border border-white/10 bg-zinc-950/85 p-5" : "rounded-[1.5rem] border border-stone-200 bg-white p-5";
  const muted = isDark ? "text-zinc-400" : "text-stone-500";
  const mutedSm = isDark ? "text-zinc-500" : "text-stone-400";
  const item = isDark ? "flex gap-4 rounded-2xl border border-white/8 bg-black/20 p-4 transition hover:opacity-80" : "flex gap-4 rounded-2xl border border-stone-200 bg-stone-50 p-4 transition hover:opacity-80";

  const displayPosts: Array<{ id: string | number; slug: string; title: string; excerpt: string; cover_url: { small: string }; category?: { name: string } }> = [];

  return (
    <ProfileShell username={username}>
      <div className={card}>
        <p className="mb-5 text-sm font-black uppercase tracking-[0.15em]">{copy.title} — {displayPosts.length}</p>
        {displayPosts.length === 0 ? (
          <p className={`text-sm ${muted}`}>{copy.empty}</p>
        ) : (
          <div className="space-y-3">
            {displayPosts.map((post) => (
              <Link key={post.id} href={`/articles/${post.slug}`} className={item}>
                <img src={post.cover_url.small} alt={post.title} className="h-16 w-16 shrink-0 rounded-xl object-cover" />
                <div className="min-w-0 flex-1">
                  {post.category && (
                    <p className={`mb-0.5 text-[10px] font-bold uppercase tracking-wider ${mutedSm}`}>{post.category.name}</p>
                  )}
                  <p className="truncate text-sm font-bold">{post.title}</p>
                  <p className={`mt-0.5 line-clamp-2 text-xs ${muted}`}>{post.excerpt}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </ProfileShell>
  );
}
