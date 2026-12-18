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

  return window.localStorage.getItem(storageKey);
}

export function persistCurrency(currency: string) {
  if (typeof window === "undefined") {
    return;
  }

  const normalized = normalizeCurrency(currency);
  window.localStorage.setItem(storageKey, normalized);
  document.cookie = `${cookieKey}=${normalized}; path=/; max-age=31536000; samesite=lax`;
}

export function buildCurrencyUrl(input: string, currency: string) {
  const normalized = normalizeCurrency(currency);
  const isAbsolute = /^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(input);
  const url = new URL(input, isAbsolute ? undefined : "https://rapgospel.local");

  url.searchParams.set("currency", normalized);

  if (isAbsolute) {
    return url.toString();
  }

  return `${url.pathname}${url.search}${url.hash}`;
}

export function formatMoney(amount: number | null | undefined, currency: string | null | undefined, locale = "en-US") {
  if (typeof amount !== "number" || Number.isNaN(amount)) {
    return getCurrencyLabel(currency);
  }

  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: normalizeCurrency(currency),
    maximumFractionDigits: 2,
  }).format(amount);
}
