import { getApiBaseUrlCandidates, listenerFetch } from "@/lib/api-base-url";

export type SmartLinkItem = {
  id: string;
  platform: string;
  url: string;
  redirectUrl: string;
  label: string;
  position: number;
  isFeatured: boolean;
  isActive: boolean;
};

export type SmartLinkDetail = {
  id: string;
  title: string;
  slug: string;
  publicUrl: string;
  coverUrl: string;
  description: string;
  releaseDate: string;
  status: string;
  themeMode: string;
  primaryCtaPlatform: string;
  artist: {
    id: string;
    username: string;
    name: string;
  };
  links: SmartLinkItem[];
};

type FetchSmartLinkDetailResult =
  | { ok: true; smartLink: SmartLinkDetail }
  | { ok: false; notFound: boolean; error: string };

function normalizeString(value: unknown, fallback = "") {
  return typeof value === "string" ? value : fallback;
}

function getSmartLinkBaseCandidates() {
  const apiBases = getApiBaseUrlCandidates();
  const origins = apiBases.map((base) => {
    try {
      return new URL(base).origin;
    } catch {
      return "";
    }
  }).filter(Boolean);

  return Array.from(new Set([...apiBases, ...origins]));
}

function mapSmartLink(payload: Record<string, unknown>, username: string, slug: string): SmartLinkDetail {
  const artist = typeof payload.artist === "object" && payload.artist !== null
    ? payload.artist as Record<string, unknown>
    : {};
  const linksRaw = Array.isArray(payload.links) ? payload.links : [];

  return {
    id: String(payload.id ?? slug),
    title: normalizeString(payload.title, "Untitled project"),
    slug: normalizeString(payload.slug, slug),
    publicUrl: normalizeString(payload.public_url, `/smart-link/${username}/projects/${slug}`),
    coverUrl: normalizeString(payload.cover_url, "/images/default-sq1.jpg"),
    description: normalizeString(payload.description),
    releaseDate: normalizeString(payload.release_date),
    status: normalizeString(payload.status, "draft"),
    themeMode: normalizeString(payload.theme_mode, "light"),
    primaryCtaPlatform: normalizeString(payload.primary_cta_platform),
    artist: {
      id: String(artist.id ?? username),
      username: normalizeString(artist.username, username),
      name: normalizeString(artist.name, username),
    },
    links: linksRaw.map((item, index) => {
      const link = (typeof item === "object" && item !== null ? item : {}) as Record<string, unknown>;
      return {
        id: String(link.id ?? index),
        platform: normalizeString(link.platform, "platform"),
        url: normalizeString(link.url),
        redirectUrl: normalizeString(link.redirect_url, `/smart-link/${username}/projects/${slug}/links/${String(link.id ?? index)}`),
        label: normalizeString(link.label, normalizeString(link.platform, "Open")),
        position: typeof link.position === "number" ? link.position : index,
        isFeatured: Boolean(link.is_featured),
        isActive: link.is_active !== false,
      };
    }).sort((a, b) => a.position - b.position),
  };
}

export async function fetchPublicSmartLinkDetail(username: string, slug: string): Promise<FetchSmartLinkDetailResult> {
  const bases = getSmartLinkBaseCandidates();
  const paths = [
    `/api/v1/artists/${username}/projects/${slug}`,
    `/smart-link/${username}/projects/${slug}`,
    `/smart-links/${username}/projects/${slug}`,
    `/${username}/projects/${slug}`,
  ];

  for (const base of bases) {
    for (const path of paths) {
      try {
        const response = await listenerFetch(`${base}${path}`, {
          headers: { Accept: "application/json" },
          cache: "no-store",
        });

        if (response.status === 404) {
          continue;
        }

        const contentType = response.headers.get("content-type") ?? "";
        if (!contentType.includes("application/json")) {
          continue;
        }

        const payload = await response.json().catch(() => ({})) as Record<string, unknown>;

        if (!response.ok) {
          return {
            ok: false,
            notFound: false,
            error: normalizeString(payload.message, `Unable to load smart link (${response.status}).`),
          };
        }

        const raw = (payload.smart_link ?? payload.data ?? payload) as Record<string, unknown>;
        return { ok: true, smartLink: mapSmartLink(raw, username, slug) };
      } catch {
        // try next candidate
      }
    }
  }

  return {
    ok: false,
    notFound: true,
    error: "Smart link not found.",
  };
}

export async function fetchPublicSmartLinkRedirect(username: string, slug: string, linkId: string) {
  const detail = await fetchPublicSmartLinkDetail(username, slug);

  if (!detail.ok) {
    return detail;
  }

  const link = detail.smartLink.links.find((item) => item.id === linkId);

  if (!link) {
    return {
      ok: false as const,
      notFound: true,
      error: "Smart link destination not found.",
    };
  }

  return {
    ok: true as const,
    link,
    smartLink: detail.smartLink,
  };
}
