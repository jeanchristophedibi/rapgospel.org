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
import { normalizeLocale, normalizeTheme, type Locale, type Theme } from "@/lib/preferences";
import { keep, readKept } from "@/lib/kept";

type PreferencesContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  theme: Theme;
  setTheme: (theme: Theme) => void;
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
}: {
  children: ReactNode;
  defaultLocale: Locale;
  defaultTheme: Theme;
}) {
  const [locale, setLocale] = useState<Locale>(defaultLocale);
  const [theme, setTheme] = useState<Theme>(defaultTheme);

  useEffect(() => {
    // The cookie wins: the dashboard may have changed the language since this browser last came here.
    const storedLocale = document.cookie.match(/(?:^|; )rg-lang=(\w+)/)?.[1] ?? readKept("rg-lang");
    const storedTheme = readKept("rg-theme");

    setLocale(normalizeLocale(storedLocale, defaultLocale));
    setTheme(normalizeTheme(storedTheme, defaultTheme));
  }, [defaultLocale, defaultTheme]);

  const router = useRouter();
  const shownLocale = useRef(defaultLocale);
  useEffect(() => {
    keep("rg-lang", locale);
    rememberForServer("rg-lang", locale);
    // Pages the server renders (the home page, titles, <html lang>) follow the new language without a reload.
    if (locale !== shownLocale.current) { shownLocale.current = locale; router.refresh(); }
  }, [locale, router]);

  useEffect(() => {
    keep("rg-theme", theme);
    rememberForServer("rg-theme", theme);
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  const value = useMemo(
    () => ({
      locale,
      setLocale,
      theme,
      setTheme,
    }),
    [locale, theme],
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
