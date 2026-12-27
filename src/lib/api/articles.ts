import { getApiBaseUrl, listenerFetch, resolveListenerErrorMessage } from "@/lib/api-base-url";

const DEFAULT_COVER = "/images/default-sq1.jpg";
const PUBLIC_API_BASE_URL = process.env.NEXT_PUBLIC_RAPGOSPEL_API_URL?.replace(/\/+$/, "") ?? "";

export type ArticleCategory = { name: string };

export type ArticleAuthor = {
  username: string;
  avatar_url: { small: string; medium: string; large: string };
};

export type ArticleListItem = {
  id: number | string;
  slug: string;
  title: string;
  excerpt: string;
  created_at: string;
  cover_url: { small: string; medium: string; large: string };
  category: ArticleCategory | null;
  author: ArticleAuthor;
};

export type ArticleDetail = ArticleListItem & {
  content: string;
};

export type FetchArticlesResult = {
  articles: ArticleListItem[];
  error: string | null;
};

export type FetchArticleDetailResult =
  | { ok: true; article: ArticleDetail; related: ArticleListItem[] }
  | { ok: false; notFound: boolean; error: string };

function resolveMediaUrl(value: unknown) {
  if (typeof value !== "string") {
    return "";
  }

  const trimmed = value.trim();
  if (!trimmed) {
    return "";
  }

  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith("data:") || trimmed.startsWith("blob:")) {
    return trimmed;
  }

  if (!PUBLIC_API_BASE_URL) {
    return trimmed;
  }

  const origin = (() => {
    try {
      return new URL(PUBLIC_API_BASE_URL).origin;
    } catch {
      return "";
    }
  })();

  if (!origin) {
    return trimmed;
  }

  try {
    return new URL(trimmed, `${origin}/`).toString();
  } catch {
    return trimmed;
  }
}

function normalizeCover(value: unknown): { small: string; medium: string; large: string } {
  if (typeof value === "string" && value) {
    const resolved = resolveMediaUrl(value);
    return { small: resolved || DEFAULT_COVER, medium: resolved || DEFAULT_COVER, large: resolved || DEFAULT_COVER };
  }
  if (typeof value === "object" && value !== null) {
    const c = value as Record<string, unknown>;
    const small = resolveMediaUrl(c.small) || DEFAULT_COVER;
    const medium = resolveMediaUrl(c.medium) || small;
    const large = resolveMediaUrl(c.large) || medium;
    return { small, medium, large };
  }
  return { small: DEFAULT_COVER, medium: DEFAULT_COVER, large: DEFAULT_COVER };
}

function normalizeAuthor(value: unknown): ArticleAuthor {
  if (typeof value === "object" && value !== null) {
    const u = value as Record<string, unknown>;
    const username = typeof u.username === "string" && u.username ? u.username : "rapgospel";
    return { username, avatar_url: normalizeCover(u.avatar_url) };
  }
  return { username: "rapgospel", avatar_url: normalizeCover(null) };
}

export function mapArticle(value: unknown): ArticleListItem {
  const item = (typeof value === "object" && value !== null ? value : {}) as Record<string, unknown>;
  const slug = typeof item.slug === "string" ? item.slug : String(item.id ?? "");
  const category =
    typeof item.category === "object" && item.category !== null
      ? { name: String((item.category as Record<string, unknown>).name ?? "") }
      : null;

  return {
    id: typeof item.id === "number" ? item.id : String(item.id ?? slug),
    slug,
    title: typeof item.title === "string" ? item.title : "Untitled",
    excerpt: typeof item.excerpt === "string" ? item.excerpt : "",
    created_at: typeof item.created_at === "string" ? item.created_at : new Date().toISOString(),
    cover_url: normalizeCover(item.cover_url),
    category,
    author: normalizeAuthor(item.author ?? item.user),
  };
}

export function mapArticleDetail(payload: Record<string, unknown>): { article: ArticleDetail; related: ArticleListItem[] } {
  const raw = (payload.article ?? payload.data ?? payload) as Record<string, unknown>;
  return {
    article: { ...mapArticle(raw), content: typeof raw.content === "string" ? raw.content : typeof raw.body === "string" ? raw.body : "" },
    related: (Array.isArray(payload.related_articles) ? payload.related_articles : []).map(mapArticle),
  };
}

export async function fetchArticles(): Promise<FetchArticlesResult> {
  const base = getApiBaseUrl();
  if (!base) return { articles: [], error: "Missing NEXT_PUBLIC_RAPGOSPEL_API_URL" };

  try {
    const res = await listenerFetch(`${base}/articles`, {
      headers: { Accept: "application/json" },
      cache: "no-store",
    });

    if (!res.ok) return { articles: [], error: resolveListenerErrorMessage(res.status, null, `Error ${res.status}`) };

    const payload = (await res.json()) as Record<string, unknown>;
    const raw = Array.isArray(payload.data)
      ? payload.data
      : Array.isArray(payload.articles)
        ? payload.articles
        : [];

    return { articles: raw.map(mapArticle), error: null };
  } catch {
    return { articles: [], error: "Unable to reach articles endpoint." };
  }
}

export async function fetchArticleDetail(slug: string): Promise<FetchArticleDetailResult> {
  const base = getApiBaseUrl();
  if (!base) return { ok: false, notFound: false, error: "Missing NEXT_PUBLIC_RAPGOSPEL_API_URL" };

  try {
    const res = await listenerFetch(`${base}/articles/${slug}`, {
      headers: { Accept: "application/json" },
      cache: "no-store",
    });

    if (res.status === 404) return { ok: false, notFound: true, error: "Article not found." };
    if (!res.ok) {
      const payload = await res.json().catch(() => ({}));
      return { ok: false, notFound: false, error: resolveListenerErrorMessage(res.status, payload, `Error ${res.status}`) };
    }

    return { ok: true, ...mapArticleDetail((await res.json()) as Record<string, unknown>) };
  } catch {
    return { ok: false, notFound: false, error: "Unable to reach article endpoint." };
  }
}
