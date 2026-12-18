import type { EntityId } from "@/data/home-data";

export type CartItem = {
  id: EntityId;
  product_slug: string;
  title: string;
  price: number;
  currency: string;
  price_label: string;
  qty: number;
  image: string;
};

export type CartPayload = {
  items: CartItem[];
  subtotal: number;
  currency: string;
  subtotal_label: string;
  profile_defaults: {
    name: string;
    address: string;
    country: string;
    city: string;
  };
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

export function getPublicCartApiBaseUrl() {
  return process.env.NEXT_PUBLIC_RAPGOSPEL_API_URL?.replace(/\/+$/, "") ?? null;
}

export function mapCartPayload(payload: Record<string, unknown>): CartPayload {
  const rawItems = Array.isArray(payload.items) ? payload.items : [];
  const profileDefaults = typeof payload.profile_defaults === "object" && payload.profile_defaults !== null
    ? payload.profile_defaults as Record<string, unknown>
    : {};

  return {
    items: rawItems.map((value, index) => {
      const item = (typeof value === "object" && value !== null ? value : {}) as Record<string, unknown>;
      const slug = typeof item.product_slug === "string" && item.product_slug ? item.product_slug : `product-${index + 1}`;

      return {
        id: normalizeId(item.id, slug),
        product_slug: slug,
        title: typeof item.title === "string" ? item.title : "Untitled product",
        price: Number(item.price ?? 0),
        currency: typeof item.currency === "string" ? item.currency : "USD",
        price_label: typeof item.price_label === "string" ? item.price_label : "",
        qty: Number(item.qty ?? 1),
        image: typeof item.image === "string" && item.image ? item.image : "/images/default-sq1.jpg",
      };
    }),
    subtotal: Number(payload.subtotal ?? 0),
    currency: typeof payload.currency === "string" ? payload.currency : "USD",
    subtotal_label: typeof payload.subtotal_label === "string" ? payload.subtotal_label : "",
    profile_defaults: {
      name: typeof profileDefaults.name === "string" ? profileDefaults.name : "",
      address: typeof profileDefaults.address === "string" ? profileDefaults.address : "",
      country: typeof profileDefaults.country === "string" ? profileDefaults.country : "",
      city: typeof profileDefaults.city === "string" ? profileDefaults.city : "",
    },
  };
}
