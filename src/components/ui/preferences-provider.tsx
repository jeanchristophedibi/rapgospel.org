"use client";

import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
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
    const storedLocale = window.localStorage.getItem("rg-locale");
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

  useEffect(() => {
    window.localStorage.setItem("rg-locale", locale);
  }, [locale]);

  useEffect(() => {
    window.localStorage.setItem("rg-theme", theme);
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
