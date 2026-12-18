const DEFAULT_IMAGE = "/images/default-sq1.jpg";

export type PurchaseItem = {
  id: string;
  order_reference?: string;
  title: string;
  artist: string;
  type: "music" | "ticket" | "product";
  date: string;
  amount: number;
  currency: string;
  amount_label: string;
  status: "completed" | "pending" | "refunded" | "payment_pending" | "pending_seller_confirmation";
  image: string;
};

export type PurchaseDetail = PurchaseItem & {
  download_url?: string;
  invoice_url?: string;
};

export function getPublicPurchasesApiBaseUrl() {
  return process.env.NEXT_PUBLIC_RAPGOSPEL_API_URL?.replace(/\/+$/, "") ?? null;
}

function normalizePurchaseType(value: unknown): PurchaseItem["type"] {
  if (value === "music" || value === "ticket" || value === "product") {
    return value;
  }

  return "product";
}

function normalizePurchaseStatus(value: unknown): PurchaseItem["status"] {
  if (
    value === "completed" ||
    value === "pending" ||
    value === "refunded" ||
    value === "payment_pending" ||
    value === "pending_seller_confirmation"
  ) {
    return value;
  }

  return "completed";
}

export function mapPurchaseItem(value: unknown): PurchaseItem {
  const item = (typeof value === "object" && value !== null ? value : {}) as Record<string, unknown>;

  return {
    id: typeof item.id === "string" && item.id ? item.id : "purchase",
    order_reference: typeof item.order_reference === "string" && item.order_reference ? item.order_reference : undefined,
    title: typeof item.title === "string" ? item.title : "Untitled purchase",
    artist: typeof item.artist === "string" ? item.artist : "RapGospel",
    type: normalizePurchaseType(item.type),
    date: typeof item.date === "string" ? item.date : (typeof item.created_at === "string" ? item.created_at : ""),
    amount: Number(item.amount ?? 0),
    currency: typeof item.currency === "string" ? item.currency : "USD",
    amount_label: typeof item.amount_label === "string" ? item.amount_label : "",
    status: normalizePurchaseStatus(item.status),
    image: typeof item.image === "string" && item.image ? item.image : DEFAULT_IMAGE,
  };
}

export function mapPurchaseDetail(payload: Record<string, unknown>): PurchaseDetail {
  const purchase = mapPurchaseItem(payload.purchase ?? payload.data ?? payload);

  return {
    ...purchase,
    download_url: typeof payload.download_url === "string" ? payload.download_url : undefined,
    invoice_url: typeof payload.invoice_url === "string" ? payload.invoice_url : undefined,
  };
}
