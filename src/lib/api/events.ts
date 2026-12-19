import type { Cover, EntityId, UserRef } from "@/data/home-data";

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

