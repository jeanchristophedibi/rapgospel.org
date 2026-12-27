import { keep, readKept } from "@/lib/kept";

export const supportedCurrencies = ["USD", "EUR", "GBP", "XOF", "XAF"] as const;

export type CurrencyCode = (typeof supportedCurrencies)[number];

const defaultCurrency: CurrencyCode = "USD";
const storageKey = "rg-currency";
const cookieKey = "rg_currency";

const currencyLabels: Record<CurrencyCode, string> = {
  USD: "USD",
  EUR: "EUR",
  GBP: "GBP",
  XOF: "XOF",
  XAF: "XAF",
};

export function normalizeCurrency(value: string | null | undefined): CurrencyCode {
  if (!value) {
    return defaultCurrency;
  }

  const upper = value.toUpperCase();

  return supportedCurrencies.includes(upper as CurrencyCode)
    ? (upper as CurrencyCode)
    : defaultCurrency;
}

export function getCurrencyLabel(currency: string | null | undefined) {
  return currencyLabels[normalizeCurrency(currency)];
}

export function readCurrencyFromLocation() {
  if (typeof window === "undefined") {
    return null;
  }

  return new URL(window.location.href).searchParams.get("currency");
}

export function readStoredCurrency() {
  if (typeof window === "undefined") {
    return null;
  }

  return readKept(storageKey);
}

export function persistCurrency(currency: string) {
  if (typeof window === "undefined") {
    return;
  }

  const normalized = normalizeCurrency(currency);
  keep(storageKey, normalized);
  document.cookie = `${cookieKey}=${normalized}; path=/; max-age=31536000; samesite=lax`;
}

