"use client";

import { useEffect, useState } from "react";
import { PlatformLinksBlock } from "@/components/artists/platform-links-block";
import { ProfileShell, getProfile } from "@/components/profile/profile-shell";
import { usePreferences } from "@/components/ui/preferences-provider";
import { getPublicArtistsApiBaseUrl, mapArtistDetail, type ArtistPlatformLink } from "@/lib/api/artists";
import { listenerFetch } from "@/lib/api-base-url";

export function ProfileLinksPage({ username }: { username: string }) {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";
  const [links, setLinks] = useState<ArtistPlatformLink[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const profile = getProfile(username);

  const copy = locale === "fr"
    ? { title: "Liens", subtitle: "Tous les liens officiels de cet artiste.", empty: "Aucun lien pour le moment.", visit: "Visiter", loading: "Chargement des liens...", failed: "Impossible de charger les liens." }
    : { title: "Links", subtitle: "All official links for this artist.", empty: "No links yet.", visit: "Visit", loading: "Loading links...", failed: "Unable to load links." };

  useEffect(() => {
    const apiBaseUrl = getPublicArtistsApiBaseUrl();

    if (!apiBaseUrl) {
      setErrorMessage(copy.failed);
      setIsLoading(false);
      return;
    }

    const controller = new AbortController();
    setIsLoading(true);
    setErrorMessage(null);

    listenerFetch(`${apiBaseUrl}/artists/${username}`, {
      headers: { Accept: "application/json" },
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(copy.failed);
        }

        return response.json() as Promise<Record<string, unknown>>;
      })
      .then((payload) => {
        setLinks(mapArtistDetail(payload).platform_links);
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }

        setLinks([]);
        setErrorMessage(error instanceof Error ? error.message : copy.failed);
      })
      .finally(() => {
        setIsLoading(false);
      });

    return () => controller.abort();
  }, [copy.failed, username]);

  const card = isDark ? "rounded-[1.5rem] border border-white/10 bg-zinc-950/85 p-5" : "rounded-[1.5rem] border border-stone-200 bg-white p-5";
  const muted = isDark ? "text-zinc-400" : "text-stone-500";

  return (
    <ProfileShell username={username}>
      <div className={card}>
        <p className="text-sm font-black uppercase tracking-[0.15em]">{copy.title}</p>
        <p className={`mt-1 mb-5 text-sm ${muted}`}>{copy.subtitle}</p>

        {isLoading ? (
          <p className={`text-sm ${muted}`}>{copy.loading}</p>
        ) : errorMessage ? (
          <p className="text-sm text-red-500">{errorMessage}</p>
        ) : (
          <PlatformLinksBlock
            links={links}
            title={copy.title}
            emptyLabel={copy.empty}
            visitLabel={copy.visit}
            isDark={isDark}
          />
        )}
      </div>
    </ProfileShell>
  );
}
