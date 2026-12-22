"use client";

import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import {
  normalizeCurrency,
  persistCurrency,
  readCurrencyFromLocation,
  readStoredCurrency,
  supportedCurrencies,
  type CurrencyCode,
} from "@/lib/currency";
import { normalizeLocale, normalizeTheme, type Locale, type Theme } from "@/lib/preferences";

type PreferencesContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  theme: Theme;
  setTheme: (theme: Theme) => void;
  currency: CurrencyCode;
  setCurrency: (currency: CurrencyCode) => void;
  supportedCurrencies: readonly CurrencyCode[];
};

// The server reads these to render the right language and theme at once, instead of French and dark first.
// On rapgospel.org the cookie covers every subdomain, so the dashboard opens in the same language.
function rememberForServer(name: string, value: string) {
  const shared = /(^|\.)rapgospel\.org$/.test(location.hostname);
  if (shared) document.cookie = `${name}=; path=/; max-age=0`; // drop the older one that was set for this host only
  document.cookie = `${name}=${value}; path=/; max-age=31536000; samesite=lax${shared ? "; domain=.rapgospel.org" : ""}`;
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

export function PreferencesProvider({
  children,
  defaultLocale,
  defaultTheme,
  defaultCurrency,
}: {
  children: ReactNode;
  defaultLocale: Locale;
  defaultTheme: Theme;
  defaultCurrency: CurrencyCode;
}) {
  const [locale, setLocale] = useState<Locale>(defaultLocale);
  const [theme, setTheme] = useState<Theme>(defaultTheme);
  const [currency, setCurrency] = useState<CurrencyCode>(defaultCurrency);

  useEffect(() => {
    // The cookie wins: the dashboard may have changed the language since this browser last came here.
    const storedLocale = document.cookie.match(/(?:^|; )rg-lang=(\w+)/)?.[1] ?? window.localStorage.getItem("rg-lang");
    const storedTheme = window.localStorage.getItem("rg-theme");
    const currencyFromLocation = readCurrencyFromLocation();
    const storedCurrency = readStoredCurrency();

    setLocale(normalizeLocale(storedLocale, defaultLocale));
    setTheme(normalizeTheme(storedTheme, defaultTheme));
    setCurrency(
      currencyFromLocation || storedCurrency
        ? normalizeCurrency(currencyFromLocation ?? storedCurrency)
        : defaultCurrency,
    );
  }, [defaultCurrency, defaultLocale, defaultTheme]);

  const router = useRouter();
  const shownLocale = useRef(defaultLocale);
  useEffect(() => {
    window.localStorage.setItem("rg-lang", locale);
    rememberForServer("rg-lang", locale);
    // Pages the server renders (the home page, titles, <html lang>) follow the new language without a reload.
    if (locale !== shownLocale.current) { shownLocale.current = locale; router.refresh(); }
  }, [locale, router]);

  useEffect(() => {
    window.localStorage.setItem("rg-theme", theme);
    rememberForServer("rg-theme", theme);
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  useEffect(() => {
    persistCurrency(currency);
  }, [currency]);

  const value = useMemo(
    () => ({
      locale,
      setLocale,
      theme,
      setTheme,
      currency,
      setCurrency,
      supportedCurrencies,
    }),
    [currency, locale, theme],
  );

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences() {
  const context = useContext(PreferencesContext);

  if (!context) {
    throw new Error("usePreferences must be used within PreferencesProvider");
  }

  return context;
}
