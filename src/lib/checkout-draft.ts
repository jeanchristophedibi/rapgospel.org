export type CheckoutDraftItem = {
  id: string;
  label: string;
  sublabel: string;
  imageUrl?: string;
  qty: number;
  price: number;
  currency: string;
};

export type CheckoutDraft = {
  from: "cart" | "tickets";
  orderId?: string;
  items: CheckoutDraftItem[];
};

const KEY = "rg_checkout_draft";

export function saveCheckoutDraft(draft: CheckoutDraft): void {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(draft));
  } catch {
    // ignore
  }
}

export function loadCheckoutDraft(): CheckoutDraft | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as CheckoutDraft) : null;
  } catch {
    return null;
  }
}

export function clearCheckoutDraft(): void {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // ignore
  }
}
