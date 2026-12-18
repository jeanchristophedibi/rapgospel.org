"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { usePreferences } from "@/components/ui/preferences-provider";

export type Profile = {
  username: string;
  full_name: string;
  bio: string;
  city: string;
  followers: number;
  following: number;
  tracks: number;
  playlists: number;
  albums: number;
  avatar: string;
  verified: boolean;
};

const profiles: Record<string, Profile> = {};

export function getProfile(username: string): Profile {
  return (
    profiles[username] ?? {
      username,
      full_name: username,
      bio: "Artist on RapGospel.",
      city: "",
      followers: 0,
      following: 0,
      tracks: 0,
      playlists: 0,
      albums: 0,
      avatar: "/images/default-sq1.jpg",
      verified: false,
    }
  );
}

const tabs = [
  { label: "Overview", href: (u: string) => `/${u}` },
  { label: "Tracks", href: (u: string) => `/${u}/tracks` },
  { label: "Playlists", href: (u: string) => `/${u}/playlists` },
  { label: "Albums", href: (u: string) => `/${u}/albums` },
  { label: "Articles", href: (u: string) => `/${u}/articles` },
  { label: "Followers", href: (u: string) => `/${u}/followers` },
  { label: "Following", href: (u: string) => `/${u}/followees` },
  { label: "Links", href: (u: string) => `/${u}/links` },
  { label: "Press Kit", href: (u: string) => `/${u}/press-kit` },
];

export function ProfileShell({ username, children }: { username: string; children: React.ReactNode }) {
  const { theme } = usePreferences();
  const isDark = theme === "dark";
  const pathname = usePathname();
  const profile = getProfile(username);

  const bg = isDark ? "bg-zinc-950 text-white" : "bg-stone-50 text-stone-950";
  const border = isDark ? "border-white/10" : "border-stone-200";
  const headerBg = isDark ? "bg-zinc-950/90" : "bg-white";
  const muted = isDark ? "text-zinc-400" : "text-stone-500";
  const strong = isDark ? "text-white" : "text-stone-900";

  return (
    <div className={`min-h-screen ${bg}`}>
      <div className={`border-b ${border} ${headerBg}`}>
        <div className="mx-auto max-w-5xl px-4 py-8 sm:py-10">
          <div className="flex flex-col gap-5 sm:flex-row sm:flex-wrap sm:items-end">
            <img
              src={profile.avatar}
              alt={profile.full_name}
              className="h-24 w-24 rounded-2xl object-cover"
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-black tracking-tight">{profile.full_name}</h1>
                {profile.verified && (
                  <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${isDark ? "border-white/20 text-zinc-300" : "border-stone-300 text-stone-600"}`}>
                    ✓ Verified
                  </span>
                )}
              </div>
              <p className={`text-sm ${muted}`}>
                @{profile.username}
                {profile.city ? ` · ${profile.city}` : ""}
              </p>
              {profile.bio && (
                <p className={`mt-2 max-w-lg text-sm ${isDark ? "text-zinc-300" : "text-stone-700"}`}>{profile.bio}</p>
              )}
              <div className={`mt-3 grid grid-cols-2 gap-3 text-sm sm:flex sm:flex-wrap sm:gap-5 ${muted}`}>
                <span>
                  <strong className={strong}>{profile.followers.toLocaleString()}</strong> followers
                </span>
                <span>
                  <strong className={strong}>{profile.following.toLocaleString()}</strong> following
                </span>
                <span>
                  <strong className={strong}>{profile.tracks}</strong> tracks
                </span>
              </div>
            </div>
            <button
              className={`w-full shrink-0 rounded-xl px-5 py-2.5 text-sm font-semibold transition sm:w-auto ${
                isDark ? "bg-white text-black hover:bg-zinc-200" : "bg-stone-950 text-white hover:bg-stone-800"
              }`}
            >
              Follow
            </button>
          </div>
        </div>

        {/* Tab nav */}
        <div className="mx-auto max-w-5xl px-4">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {tabs.map((tab) => {
              const href = tab.href(username);
              const isActive = pathname === href;
              return (
                <Link
                  key={tab.label}
                  href={href}
                  className={`shrink-0 rounded-full border px-4 py-2.5 text-sm font-semibold transition ${
                    isActive
                      ? isDark
                        ? "border-white/20 bg-white text-black"
                        : "border-stone-950 bg-stone-950 text-white"
                      : isDark
                      ? "border-white/10 bg-white/5 text-zinc-500 hover:text-zinc-300"
                      : "border-stone-200 bg-white text-stone-400 hover:text-stone-700"
                  }`}
                >
                  {tab.label}
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4 py-8">{children}</div>
    </div>
  );
}
