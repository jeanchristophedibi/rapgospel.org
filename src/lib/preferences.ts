import { normalizeCurrency, type CurrencyCode } from "@/lib/currency";

export type Locale = "en" | "fr";
export type Theme = "dark" | "light";

const defaultLocale: Locale = "en";
const defaultTheme: Theme = "dark";

export function normalizeLocale(value: string | null | undefined, fallback: Locale = defaultLocale): Locale {
  return value === "en" || value === "fr" ? value : fallback;
}

export function normalizeTheme(value: string | null | undefined, fallback: Theme = defaultTheme): Theme {
  return value === "dark" || value === "light" ? value : fallback;
}

export function getPreferenceDefaults() {
  const locale = normalizeLocale(
    process.env.DEFAULT_LANGUAGE ?? process.env.NEXT_PUBLIC_DEFAULT_LANGUAGE,
    defaultLocale,
  );
  const theme = normalizeTheme(
    process.env.DEFAULT_THEME ?? process.env.NEXT_PUBLIC_DEFAULT_THEME,
    defaultTheme,
  );
  const currency = normalizeCurrency(
    process.env.DEFAULT_CURRENCY ?? process.env.NEXT_PUBLIC_DEFAULT_CURRENCY,
  );

  return { locale, theme, currency } satisfies {
    locale: Locale;
    theme: Theme;
    currency: CurrencyCode;
  };
}
