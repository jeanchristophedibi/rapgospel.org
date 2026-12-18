"use client";

import Link from "next/link";
import { ProfileShell } from "@/components/profile/profile-shell";
import { usePreferences } from "@/components/ui/preferences-provider";

type FollowerItem = {
  username: string;
  avatar: string;
  full_name: string;
  verified: boolean;
  tracks: number;
};

const followers: FollowerItem[] = [];

export function ProfileFollowersPage({ username }: { username: string }) {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";

  const copy = locale === "fr"
    ? { title: "Abonnés", tracks: "sons", follow: "Suivre" }
    : { title: "Followers", tracks: "tracks", follow: "Follow" };

  const card = isDark ? "rounded-[1.5rem] border border-white/10 bg-zinc-950/85 p-5" : "rounded-[1.5rem] border border-stone-200 bg-white p-5";
  const mutedSm = isDark ? "text-zinc-500" : "text-stone-400";
  const item = isDark ? "flex items-center gap-3 rounded-2xl border border-white/8 bg-black/20 p-4" : "flex items-center gap-3 rounded-2xl border border-stone-200 bg-stone-50 p-4";

  return (
    <ProfileShell username={username}>
      <div className={card}>
        <p className="mb-5 text-sm font-black uppercase tracking-[0.15em]">{copy.title} — {followers.length}</p>
        <div className="space-y-2.5">
          {followers.map((f) => (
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
              <button className={`shrink-0 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${isDark ? "border-white/15 text-zinc-300 hover:border-white/30" : "border-stone-300 text-stone-600 hover:border-stone-500"}`}>
                {copy.follow}
              </button>
            </div>
          ))}
          {followers.length === 0 && (
            <p className={`rounded-2xl border p-4 text-sm ${isDark ? "border-white/10 bg-black/20 text-zinc-400" : "border-stone-200 bg-stone-50 text-stone-500"}`}>
              {locale === "fr"
                ? "Aucun abonné n'est affiché pour le moment. Cette vue attend le branchement du backend social."
                : "No followers are displayed yet. This view is waiting for the social backend to be connected."}
            </p>
          )}
        </div>
      </div>
    </ProfileShell>
  );
}
