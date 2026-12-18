import type { Cover, EntityId } from "@/data/home-data";

const DEFAULT_COVER = "/images/default-sq1.jpg";
const PUBLIC_API_BASE_URL = process.env.NEXT_PUBLIC_RAPGOSPEL_API_URL?.replace(/\/+$/, "") ?? "";

export type ProductCategory = "all" | "music" | "gear" | "merch" | "service";

export type ProductListItem = {
  id: EntityId;
  slug: string;
  title: string;
  artist_slug: string;
  artist_name: string;
  type: Exclude<ProductCategory, "all">;
  category: string;
  price: number;
  currency: string;
  price_label: string;
  stock: number;
  description: string;
  cover_url: Cover;
};

export type ProductDetailItem = ProductListItem & {
  images: string[];
  related_products: ProductListItem[];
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

function normalizeProductType(value: unknown): Exclude<ProductCategory, "all"> {
  if (value === "music" || value === "gear" || value === "merch" || value === "service") {
    return value;
  }

  return "music";
}

export function getPublicStoreApiBaseUrl() {
  return PUBLIC_API_BASE_URL || null;
}

export function mapProductListItem(value: unknown): ProductListItem {
  const item = (typeof value === "object" && value !== null ? value : {}) as Record<string, unknown>;
  const slug = typeof item.slug === "string" && item.slug ? item.slug : String(item.id ?? "product");
  const artistSlug = typeof item.artist_slug === "string" && item.artist_slug
    ? item.artist_slug
    : typeof item.username === "string" && item.username
      ? item.username
      : "rapgospel";
  const artistName =
    (typeof item.artist_name === "string" && item.artist_name) ||
    (typeof item.artist === "string" && item.artist) ||
    artistSlug;

  return {
    id: normalizeId(item.id, slug),
    slug,
    title: typeof item.title === "string" ? item.title : "Untitled product",
    artist_slug: artistSlug,
    artist_name: artistName,
    type: normalizeProductType(item.type),
    category: typeof item.category === "string" ? item.category : "",
    price: Number(item.price ?? 0),
    currency: typeof item.currency === "string" ? item.currency : "USD",
    price_label: typeof item.price_label === "string" ? item.price_label : "",
    stock: Number(item.stock ?? 0),
    description: typeof item.description === "string" ? item.description : "",
    cover_url: normalizeCover(item.cover_url ?? item.image),
  };
}

export function mapProductDetail(payload: Record<string, unknown>): ProductDetailItem {
  const product = mapProductListItem(payload.product ?? payload.data ?? payload);
  const productRecord = (typeof (payload.product ?? payload.data ?? payload) === "object" && (payload.product ?? payload.data ?? payload) !== null
    ? (payload.product ?? payload.data ?? payload) as Record<string, unknown>
    : {}) as Record<string, unknown>;
  const images = Array.isArray(productRecord.images)
    ? productRecord.images.filter((entry): entry is string => typeof entry === "string" && Boolean(entry))
    : [];

  return {
    ...product,
    images: images.length > 0 ? images : [product.cover_url.large],
    related_products: Array.isArray(payload.related_products) ? payload.related_products.map(mapProductListItem) : [],
  };
}
