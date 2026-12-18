"use client";

import Link from "next/link";
import { ProfileShell } from "@/components/profile/profile-shell";
import { usePreferences } from "@/components/ui/preferences-provider";

type FolloweeItem = {
  username: string;
  full_name: string;
  avatar: string;
  tracks: number;
  verified: boolean;
};

const followees: FolloweeItem[] = [];

export function ProfileFolloweesPage({ username }: { username: string }) {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";

  const copy = locale === "fr"
    ? { title: "Abonnements", tracks: "sons", unfollow: "Suivi" }
    : { title: "Following", tracks: "tracks", unfollow: "Following" };

  const card = isDark ? "rounded-[1.5rem] border border-white/10 bg-zinc-950/85 p-5" : "rounded-[1.5rem] border border-stone-200 bg-white p-5";
  const mutedSm = isDark ? "text-zinc-500" : "text-stone-400";
  const item = isDark ? "flex items-center gap-3 rounded-2xl border border-white/8 bg-black/20 p-4" : "flex items-center gap-3 rounded-2xl border border-stone-200 bg-stone-50 p-4";

  return (
    <ProfileShell username={username}>
      <div className={card}>
        <p className="mb-5 text-sm font-black uppercase tracking-[0.15em]">{copy.title} — {followees.length}</p>
        <div className="space-y-2.5">
          {followees.map((f) => (
            <div key={f.username} className={item}>
              <Link href={`/${f.username}`}>
                <img src={f.avatar} alt={f.full_name} className="h-11 w-11 rounded-full object-cover" />
              </Link>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <Link href={`/${f.username}`} className="truncate text-sm font-bold hover:underline">{f.full_name}</Link>
                  {f.verified && <span className={`text-[10px] ${mutedSm}`}>✓</span>}
                </div>
                <p className={`text-xs ${mutedSm}`}>@{f.username} · {f.tracks} {copy.tracks}</p>
              </div>
              <button className={`shrink-0 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${isDark ? "border-white/20 bg-white/8 text-zinc-300 hover:bg-white/15" : "border-stone-300 bg-stone-100 text-stone-700 hover:bg-stone-200"}`}>
                {copy.unfollow}
              </button>
            </div>
          ))}
          {followees.length === 0 && (
            <p className={`rounded-2xl border p-4 text-sm ${isDark ? "border-white/10 bg-black/20 text-zinc-400" : "border-stone-200 bg-stone-50 text-stone-500"}`}>
              {locale === "fr"
                ? "Aucun abonnement n'est affiché pour le moment. Cette vue attend le branchement du backend social."
                : "No followees are displayed yet. This view is waiting for the social backend to be connected."}
            </p>
          )}
        </div>
      </div>
    </ProfileShell>
  );
}
