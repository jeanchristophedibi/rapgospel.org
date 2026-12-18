import { getApiBaseUrlCandidates } from "@/lib/api-base-url";

export type VerseItem = {
  reference: string;
  text: string;
};

export type VerseThemeGroup = {
  theme: string;
  label: string;
  verses: VerseItem[];
};

export type VerseThemeOption = {
  key: string;
  label: string;
};

type VersePayload = {
  data?: VerseThemeGroup[];
  available_themes?: VerseThemeOption[];
};

export async function fetchPublicVerses(theme?: string) {
  const bases = getApiBaseUrlCandidates();
  let lastError: Error | null = null;

  for (const base of bases) {
    try {
      const url = new URL(`${base}/verses`);
      if (theme) {
        url.searchParams.set("theme", theme);
      }

      const response = await fetch(url.toString(), {
        headers: {
          Accept: "application/json",
        },
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error(`Unable to load verses (${response.status}).`);
      }

      const payload = (await response.json()) as VersePayload;

      return {
        groups: Array.isArray(payload.data) ? payload.data : [],
        themes: Array.isArray(payload.available_themes) ? payload.available_themes : [],
      };
    } catch (error) {
      lastError = error instanceof Error ? error : new Error("Unknown verses fetch error");
    }
  }

  throw lastError ?? new Error("No API base URL configured for verses.");
}
