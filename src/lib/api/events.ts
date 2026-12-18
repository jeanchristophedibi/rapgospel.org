import type { Cover, EntityId, UserRef } from "@/data/home-data";
import { getApiBaseUrl, listenerFetch, resolveListenerErrorMessage } from "@/lib/api-base-url";
import { getBackendAuthToken } from "@/lib/auth-token";

const DEFAULT_COVER = "/images/default-sq1.jpg";
const PUBLIC_API_BASE_URL = process.env.NEXT_PUBLIC_RAPGOSPEL_API_URL?.replace(/\/+$/, "") ?? "";

export type EventAccess = {
  mode: "free" | "ticket" | "live";
  href: string;
  price_label: string;
};

export type EventListItem = {
  id: EntityId;
  slug: string;
  title: string;
  description: string;
  event_start: string;
  venue?: string;
  city?: string;
  online: boolean;
  cover_url: Cover;
  access: EventAccess;
  author: UserRef;
  saves_count: number;
};

export type EventDetailItem = EventListItem & {
  lineup: UserRef[];
  related_events: EventListItem[];
};

export type CreateEventPayload = {
  title: string;
  description: string;
  eventDate: string;
  eventTime: string;
  isOnline: boolean;
  streamUrl: string;
  venue: string;
  city: string;
  ticketMode: "free" | "paid";
  ticketPrice: string;
  ticketCurrency: string;
  visibility: "public" | "private" | "unlisted";
  coverImage: File | null;
};

export type CreateEventResult =
  | { ok: true; slug: string }
  | { ok: false; error: string };

export async function fetchUpcomingPopupEvents() {
  const apiBaseUrl = getPublicEventsApiBaseUrl();

  if (!apiBaseUrl) {
    return [] as EventListItem[];
  }

  try {
    const response = await listenerFetch(`${apiBaseUrl}/events/featured/upcoming-popup`, {
      headers: {
        Accept: "application/json",
      },
      cache: "no-store",
    });

    if (!response.ok) {
      return [] as EventListItem[];
    }

    const payload = (await response.json()) as Record<string, unknown>;
    const rawItems = Array.isArray(payload.data)
      ? payload.data
      : Array.isArray(payload.events)
        ? payload.events
        : [];

    return rawItems.map(mapEventListItem).slice(0, 3);
  } catch {
    return [] as EventListItem[];
  }
}

function normalizeId(value: unknown, fallbackKey: string): EntityId {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string" && value) {
    return value;
  }

  return fallbackKey;
}

function normalizeCover(value: unknown): Cover {
  if (typeof value === "string" && value) {
    return {
      small: value,
      medium: value,
      large: value,
      cropped_image: value,
    };
  }

  if (typeof value === "object" && value !== null) {
    const cover = value as Record<string, unknown>;
    const small = typeof cover.small === "string" && cover.small ? cover.small : DEFAULT_COVER;
    const medium = typeof cover.medium === "string" && cover.medium ? cover.medium : small;
    const large = typeof cover.large === "string" && cover.large ? cover.large : medium;
    const cropped = typeof cover.cropped_image === "string" && cover.cropped_image ? cover.cropped_image : medium;

    return { small, medium, large, cropped_image: cropped };
  }

  return {
    small: DEFAULT_COVER,
    medium: DEFAULT_COVER,
    large: DEFAULT_COVER,
    cropped_image: DEFAULT_COVER,
  };
}

function normalizeUser(value: unknown, fallbackName = "RapGospel", fallbackUsername = "rapgospel"): UserRef {
  if (typeof value === "object" && value !== null) {
    const user = value as Record<string, unknown>;
    const username =
      (typeof user.username === "string" && user.username) ||
      (typeof user.slug === "string" && user.slug) ||
      fallbackUsername;
    const fullName =
      (typeof user.full_name === "string" && user.full_name) ||
      (typeof user.name === "string" && user.name) ||
      fallbackName ||
      username;

    return {
      username,
      full_name: fullName,
      name: fullName,
      city: typeof user.city === "string" ? user.city : undefined,
      country: typeof user.country === "string" ? user.country : undefined,
      avatar_url: normalizeCover(user.avatar_url ?? user.image),
    };
  }

  return {
    username: fallbackUsername,
    full_name: fallbackName,
    name: fallbackName,
    city: undefined,
    country: undefined,
    avatar_url: normalizeCover(null),
  };
}

function normalizeAccess(value: unknown, slug: string, online: boolean): EventAccess {
  if (typeof value === "object" && value !== null) {
    const access = value as Record<string, unknown>;
    return {
      mode: access.mode === "live" ? "live" : access.mode === "free" ? "free" : "ticket",
      href: typeof access.href === "string" && access.href ? access.href : `/events/${slug}/tickets`,
      price_label: typeof access.price_label === "string" && access.price_label ? access.price_label : (online ? "Free" : "Tickets"),
    };
  }

  return {
    mode: online ? "live" : "ticket",
    href: `/events/${slug}/tickets`,
    price_label: online ? "Free" : "Tickets",
  };
}

export function getPublicEventsApiBaseUrl() {
  return PUBLIC_API_BASE_URL || null;
}

export function mapEventListItem(value: unknown): EventListItem {
  const item = (typeof value === "object" && value !== null ? value : {}) as Record<string, unknown>;
  const slug = typeof item.slug === "string" && item.slug ? item.slug : String(item.id ?? "event");
  const online = Boolean(item.online);
  const eventStart = typeof item.event_start === "string" && item.event_start
    ? item.event_start
    : "";

  return {
    id: normalizeId(item.id, slug),
    slug,
    title: typeof item.title === "string" ? item.title : "Untitled event",
    description: typeof item.description === "string" ? item.description : "",
    event_start: eventStart,
    venue: typeof item.venue === "string" ? item.venue : undefined,
    city: typeof item.city === "string" ? item.city : undefined,
    online,
    cover_url: normalizeCover(item.cover_url),
    access: normalizeAccess(item.access, slug, online),
    author: normalizeUser(item.author ?? item.user, "RapGospel", "rapgospel"),
    saves_count: Number(item.saves_count ?? 0),
  };
}

export function mapEventDetail(payload: Record<string, unknown>): EventDetailItem {
  const event = mapEventListItem(payload.event ?? payload.data ?? payload);

  return {
    ...event,
    lineup: Array.isArray(payload.lineup)
      ? payload.lineup.map((entry, index) => normalizeUser(entry, `Lineup ${index + 1}`, `lineup-${index + 1}`))
      : [],
    related_events: Array.isArray(payload.related_events) ? payload.related_events.map(mapEventListItem) : [],
  };
}

export async function createEvent(payload: CreateEventPayload): Promise<CreateEventResult> {
  const apiBaseUrl = getApiBaseUrl();
  if (!apiBaseUrl) {
    return { ok: false, error: "Missing NEXT_PUBLIC_RAPGOSPEL_API_URL configuration." };
  }

  const token = getBackendAuthToken();
  if (!token) {
    return { ok: false, error: "Vous devez être connecté pour créer un événement." };
  }

  const formData = new FormData();
  formData.append("title", payload.title);
  formData.append("description", payload.description);
  formData.append("event_date", payload.eventDate);
  formData.append("event_time", payload.eventTime);
  formData.append("is_online", payload.isOnline ? "1" : "0");
  formData.append("stream_url", payload.streamUrl);
  formData.append("ticket_mode", payload.ticketMode);
  formData.append("ticket_price", payload.ticketMode === "paid" ? payload.ticketPrice : "0");
  formData.append("ticket_currency", payload.ticketCurrency);
  formData.append("venue", payload.venue);
  formData.append("city", payload.city);
  formData.append("visibility", payload.visibility);
  if (payload.coverImage) {
    formData.append("cover_image", payload.coverImage);
  }

  try {
    const response = await listenerFetch(`${apiBaseUrl}/events`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });

    const data = await response.json().catch(() => ({})) as Record<string, unknown>;

    if (!response.ok) {
      const errors = typeof data.errors === "object" && data.errors !== null
        ? data.errors as Record<string, unknown>
        : null;
      const firstFieldError = errors
        ? Object.values(errors).find((value) => Array.isArray(value) && typeof value[0] === "string")
        : null;

      return {
        ok: false,
        error: (Array.isArray(firstFieldError) ? String(firstFieldError[0]) : null)
          ?? resolveListenerErrorMessage(response.status, data, `Erreur lors de la création (${response.status}).`),
      };
    }

    const event = (data.event ?? data.data) as Record<string, unknown> | undefined;
    return { ok: true, slug: typeof event?.slug === "string" ? event.slug : "" };
  } catch {
    return { ok: false, error: "Impossible de joindre le serveur." };
  }
}
