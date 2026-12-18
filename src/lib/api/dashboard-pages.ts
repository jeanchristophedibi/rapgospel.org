import { getApiBaseUrl, listenerFetch, resolveListenerErrorMessage } from "@/lib/api-base-url";
import { getPublicEventsApiBaseUrl, mapEventListItem, type EventListItem } from "@/lib/api/events";
import { mapProductListItem, type ProductListItem } from "@/lib/api/store";
import { mapTrackListItem, type TrackListItem } from "@/lib/api/tracks";
import { getBackendAuthToken } from "@/lib/auth-token";

export type CreatorProject = {
  id: string;
  title: string;
  slug: string;
  publicUrl: string;
  status: "published" | "draft";
  type: string;
  description: string;
  coverUrl: string;
  coverPath: string;
  releaseDate: string;
  themeMode: string;
  primaryCtaPlatform: string;
  destinationCount: number;
  totalClicks: number;
  topPlatform: string;
  updatedAt: string;
  links: Array<{
    id: string;
    platform: string;
    url: string;
    position: number;
    isFeatured: boolean;
    isActive: boolean;
  }>;
};

export type CreateCreatorProjectPayload = {
  title: string;
  slug?: string;
  coverPath?: string;
  description?: string;
  releaseDate?: string;
  status?: "draft" | "published" | "archived";
  isPublished?: boolean;
  primaryCtaPlatform?: string;
  themeMode?: string;
  links?: Array<{
    platform?: string;
    url: string;
    position?: number;
    isFeatured?: boolean;
    isActive?: boolean;
  }>;
};

export type CreatorSale = {
  id: string;
  description: string;
  type: "track" | "ticket" | "product";
  amount: number;
  fee: number;
  currency: string;
  date: string;
  status: "paid" | "pending" | "failed";
};

function getPublicApiBaseUrl() {
  return process.env.NEXT_PUBLIC_RAPGOSPEL_API_URL?.replace(/\/+$/, "") ?? null;
}

function getAuthHeaders() {
  const token = getBackendAuthToken();
  if (!token) {
    throw new Error("Missing authenticated session.");
  }

  return {
    Accept: "application/json",
    Authorization: `Bearer ${token}`,
  };
}

export async function fetchManagedTracks(artistUsername: string) {
  const apiBaseUrl = getApiBaseUrl();
  if (!apiBaseUrl) {
    throw new Error("Missing NEXT_PUBLIC_RAPGOSPEL_API_URL configuration.");
  }

  const url = new URL(`${apiBaseUrl}/tracks`);
  url.searchParams.set("per_page", "100");
  url.searchParams.set("artist", artistUsername);

  const response = await listenerFetch(url.toString(), {
    headers: { Accept: "application/json" },
    cache: "no-store",
  });
  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(resolveListenerErrorMessage(response.status, payload, `Unable to load managed tracks (${response.status}).`));
  }

  const rawItems = Array.isArray((payload as Record<string, unknown>).data)
    ? ((payload as Record<string, unknown>).data as unknown[])
    : Array.isArray((payload as Record<string, unknown>).tracks)
      ? ((payload as Record<string, unknown>).tracks as unknown[])
      : [];

  return rawItems
    .map(mapTrackListItem)
    .filter((item) => item.user.username.toLowerCase() === artistUsername.toLowerCase()) as TrackListItem[];
}

export async function fetchManagedEvents(artistUsername: string) {
  const apiBaseUrl = getPublicEventsApiBaseUrl();
  if (!apiBaseUrl) {
    throw new Error("Missing NEXT_PUBLIC_RAPGOSPEL_API_URL configuration.");
  }

  const url = new URL(`${apiBaseUrl}/events`);
  url.searchParams.set("scope", "all");

  const response = await listenerFetch(url.toString(), {
    headers: { Accept: "application/json" },
    cache: "no-store",
  });
  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(resolveListenerErrorMessage(response.status, payload, `Unable to load managed events (${response.status}).`));
  }

  const rawItems = Array.isArray((payload as Record<string, unknown>).data)
    ? ((payload as Record<string, unknown>).data as unknown[])
    : Array.isArray((payload as Record<string, unknown>).events)
      ? ((payload as Record<string, unknown>).events as unknown[])
      : [];

  return rawItems
    .map(mapEventListItem)
    .filter((item) => item.author.username.toLowerCase() === artistUsername.toLowerCase()) as EventListItem[];
}

export async function fetchManagedProducts(currency: string) {
  const apiBaseUrl = getPublicApiBaseUrl();
  if (!apiBaseUrl) {
    throw new Error("Missing NEXT_PUBLIC_RAPGOSPEL_API_URL configuration.");
  }

  const url = new URL(`${apiBaseUrl}/store/products`);
  url.searchParams.set("currency", currency);

  const response = await listenerFetch(url.toString(), {
    headers: { Accept: "application/json" },
    cache: "no-store",
  });
  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(resolveListenerErrorMessage(response.status, payload, `Unable to load managed products (${response.status}).`));
  }

  const rawItems = Array.isArray((payload as Record<string, unknown>).data)
    ? ((payload as Record<string, unknown>).data as unknown[])
    : Array.isArray((payload as Record<string, unknown>).products)
      ? ((payload as Record<string, unknown>).products as unknown[])
      : [];

  return rawItems.map(mapProductListItem) as ProductListItem[];
}

function mapProject(value: unknown): CreatorProject {
  const item = (typeof value === "object" && value !== null ? value : {}) as Record<string, unknown>;
  const id = String(item.id ?? item.slug ?? crypto.randomUUID());
  const title = typeof item.title === "string" && item.title
    ? item.title
    : typeof item.name === "string" && item.name
      ? item.name
      : "Untitled project";

  return {
    id,
    title,
    slug: typeof item.slug === "string" && item.slug ? item.slug : id,
    publicUrl: typeof item.public_url === "string" && item.public_url
      ? item.public_url
      : typeof item.slug === "string" && item.slug
        ? `/smart-link/${String((item.artist as Record<string, unknown> | undefined)?.username ?? "")}/projects/${item.slug}`
        : id,
    status: item.status === "published" ? "published" : "draft",
    type: typeof item.type === "string" && item.type ? item.type : "smart-link",
    description: typeof item.description === "string" ? item.description : "",
    coverUrl: typeof item.cover_url === "string" ? item.cover_url : "",
    coverPath: typeof item.cover_path === "string" ? item.cover_path : "",
    releaseDate: typeof item.release_date === "string" ? item.release_date : "",
    themeMode: typeof item.theme_mode === "string" && item.theme_mode ? item.theme_mode : "light",
    primaryCtaPlatform: typeof item.primary_cta_platform === "string" ? item.primary_cta_platform : "",
    destinationCount: Number(item.destination_count ?? item.destinations_count ?? item.links_count ?? 0),
    totalClicks: Number(item.total_clicks ?? item.clicks_count ?? item.views_count ?? 0),
    topPlatform: typeof item.top_platform === "string" ? item.top_platform : "-",
    updatedAt: typeof item.updated_at === "string" ? item.updated_at : "",
    links: Array.isArray(item.links)
      ? item.links.map((value, index) => {
        const link = (typeof value === "object" && value !== null ? value : {}) as Record<string, unknown>;
        return {
          id: String(link.id ?? index),
          platform: typeof link.platform === "string" ? link.platform : "",
          url: typeof link.url === "string" ? link.url : "",
          position: typeof link.position === "number" ? link.position : index,
          isFeatured: Boolean(link.is_featured),
          isActive: link.is_active !== false,
        };
      })
      : [],
  };
}

export async function createManagedProject(payload: CreateCreatorProjectPayload) {
  const apiBaseUrl = getApiBaseUrl();
  if (!apiBaseUrl) {
    throw new Error("Missing NEXT_PUBLIC_RAPGOSPEL_API_URL configuration.");
  }

  const body = {
    title: payload.title,
    ...(payload.slug ? { slug: payload.slug } : {}),
    ...(payload.coverPath ? { cover_path: payload.coverPath } : {}),
    ...(payload.description ? { description: payload.description } : {}),
    ...(payload.releaseDate ? { release_date: payload.releaseDate } : {}),
    ...(payload.status ? { status: payload.status } : {}),
    ...(typeof payload.isPublished === "boolean" ? { is_published: payload.isPublished } : {}),
    ...(payload.primaryCtaPlatform ? { primary_cta_platform: payload.primaryCtaPlatform } : {}),
    ...(payload.themeMode ? { theme_mode: payload.themeMode } : {}),
    ...(payload.links ? {
      links: payload.links.map((link, index) => ({
        ...(link.platform ? { platform: link.platform.toLowerCase() } : {}),
        url: link.url,
        position: typeof link.position === "number" ? link.position : index,
        is_featured: link.isFeatured ?? index === 0,
        is_active: link.isActive ?? true,
      })),
    } : {}),
  };

  const response = await listenerFetch(`${apiBaseUrl}/me/projects`, {
    method: "POST",
    headers: {
      ...getAuthHeaders(),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const errors = typeof data.errors === "object" && data.errors !== null
      ? data.errors as Record<string, unknown>
      : null;
    const firstFieldError = errors
      ? Object.values(errors).find((value) => Array.isArray(value) && typeof value[0] === "string")
      : null;

    throw new Error(
      (Array.isArray(firstFieldError) ? String(firstFieldError[0]) : null)
      ?? resolveListenerErrorMessage(response.status, data, `Unable to create smart link (${response.status}).`),
    );
  }

  const raw = (data.smart_link ?? data.data ?? data) as Record<string, unknown>;

  return {
    id: String(raw.id ?? ""),
    slug: typeof raw.slug === "string" ? raw.slug : "",
    publicUrl: typeof raw.public_url === "string" ? raw.public_url : "",
  };
}

export async function updateManagedProject(projectId: string, payload: CreateCreatorProjectPayload) {
  const apiBaseUrl = getApiBaseUrl();
  if (!apiBaseUrl) {
    throw new Error("Missing NEXT_PUBLIC_RAPGOSPEL_API_URL configuration.");
  }

  const body = {
    title: payload.title,
    ...(payload.slug ? { slug: payload.slug } : {}),
    ...(payload.coverPath ? { cover_path: payload.coverPath } : {}),
    ...(payload.description ? { description: payload.description } : {}),
    ...(payload.releaseDate ? { release_date: payload.releaseDate } : {}),
    ...(payload.status ? { status: payload.status } : {}),
    ...(typeof payload.isPublished === "boolean" ? { is_published: payload.isPublished } : {}),
    ...(payload.primaryCtaPlatform ? { primary_cta_platform: payload.primaryCtaPlatform } : {}),
    ...(payload.themeMode ? { theme_mode: payload.themeMode } : {}),
    ...(payload.links ? {
      links: payload.links.map((link, index) => ({
        ...(link.platform ? { platform: link.platform.toLowerCase() } : {}),
        url: link.url,
        position: typeof link.position === "number" ? link.position : index,
        is_featured: link.isFeatured ?? index === 0,
        is_active: link.isActive ?? true,
      })),
    } : {}),
  };

  const response = await listenerFetch(`${apiBaseUrl}/me/projects/${projectId}`, {
    method: "PUT",
    headers: {
      ...getAuthHeaders(),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const errors = typeof data.errors === "object" && data.errors !== null
      ? data.errors as Record<string, unknown>
      : null;
    const firstFieldError = errors
      ? Object.values(errors).find((value) => Array.isArray(value) && typeof value[0] === "string")
      : null;

    throw new Error(
      (Array.isArray(firstFieldError) ? String(firstFieldError[0]) : null)
      ?? resolveListenerErrorMessage(response.status, data, `Unable to update smart link (${response.status}).`),
    );
  }

  const raw = (data.smart_link ?? data.data ?? data) as Record<string, unknown>;

  return {
    id: String(raw.id ?? projectId),
    slug: typeof raw.slug === "string" ? raw.slug : "",
    publicUrl: typeof raw.public_url === "string" ? raw.public_url : "",
  };
}

export async function publishManagedProject(projectId: string) {
  const apiBaseUrl = getApiBaseUrl();
  if (!apiBaseUrl) {
    throw new Error("Missing NEXT_PUBLIC_RAPGOSPEL_API_URL configuration.");
  }

  const response = await listenerFetch(`${apiBaseUrl}/me/projects/${projectId}/publish`, {
    method: "POST",
    headers: {
      ...getAuthHeaders(),
      "Content-Type": "application/json",
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(resolveListenerErrorMessage(response.status, data, `Unable to publish smart link (${response.status}).`));
  }

  return data;
}

export async function fetchManagedProjects() {
  const apiBaseUrl = getApiBaseUrl();
  if (!apiBaseUrl) {
    throw new Error("Missing NEXT_PUBLIC_RAPGOSPEL_API_URL configuration.");
  }

  const response = await listenerFetch(`${apiBaseUrl}/me/projects`, {
    headers: getAuthHeaders(),
    cache: "no-store",
  });
  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(resolveListenerErrorMessage(response.status, payload, `Unable to load smart links (${response.status}).`));
  }

  const rawItems = Array.isArray((payload as Record<string, unknown>).data)
    ? ((payload as Record<string, unknown>).data as unknown[])
    : Array.isArray((payload as Record<string, unknown>).projects)
      ? ((payload as Record<string, unknown>).projects as unknown[])
      : [];

  return rawItems.map(mapProject);
}

function mapSale(value: unknown): CreatorSale {
  const item = (typeof value === "object" && value !== null ? value : {}) as Record<string, unknown>;
  const rawType = typeof item.type === "string" ? item.type : "product";
  const normalizedType = rawType === "track" || rawType === "ticket" ? rawType : "product";
  const amount = Number(item.amount ?? item.total ?? item.net_amount ?? 0);
  const fee = Number(item.fee ?? item.platform_fee ?? 0);
  const description = typeof item.description === "string" && item.description
    ? item.description
    : typeof item.title === "string" && item.title
      ? item.title
      : typeof item.reference === "string" && item.reference
        ? item.reference
        : "Transaction";

  return {
    id: String(item.id ?? item.reference ?? description),
    description,
    type: normalizedType,
    amount,
    fee,
    currency: typeof item.currency === "string" && item.currency ? item.currency : "EUR",
    date: typeof item.created_at === "string"
      ? item.created_at
      : typeof item.date === "string"
        ? item.date
        : "",
    status: item.status === "pending" || item.status === "failed" ? item.status : "paid",
  };
}

export async function fetchCreatorSales() {
  const apiBaseUrl = getApiBaseUrl();
  if (!apiBaseUrl) {
    throw new Error("Missing NEXT_PUBLIC_RAPGOSPEL_API_URL configuration.");
  }

  const response = await listenerFetch(`${apiBaseUrl}/sales`, {
    headers: getAuthHeaders(),
    cache: "no-store",
  });
  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(resolveListenerErrorMessage(response.status, payload, `Unable to load sales (${response.status}).`));
  }

  const rawItems = Array.isArray((payload as Record<string, unknown>).data)
    ? ((payload as Record<string, unknown>).data as unknown[])
    : Array.isArray((payload as Record<string, unknown>).sales)
      ? ((payload as Record<string, unknown>).sales as unknown[])
      : [];

  return rawItems.map(mapSale);
}
