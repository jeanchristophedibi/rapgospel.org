import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Archivo, Geist_Mono, Inter } from "next/font/google";
import { AuthProvider } from "@/components/auth/auth-provider";
import { InAppNotificationProvider } from "@/components/notifications/in-app-notification-provider";
import { PlayerProvider } from "@/components/player/player-provider";
import { PreferencesProvider } from "@/components/ui/preferences-provider";
import { RouteTransitionFeedback } from "@/components/ui/route-transition-feedback";
import { AppChoice } from "@/components/system/app-choice";
import { GoogleTag } from "@/components/system/google-tag";
import { MobileTabBar } from "@/components/system/mobile-tab-bar";
import { OfflineSupport } from "@/components/system/offline-support";
import { RoutePrefetcher } from "@/components/system/route-prefetcher";
import { VisitBeacon } from "@/components/system/visit-beacon";
import { AUTH_COOKIE_NAME, BACKEND_AUTH_COOKIE_NAME } from "@/lib/auth-constants";
import { readSessionToken } from "@/lib/session";
import { ScrollRevealProvider } from "@/components/ui/scroll-reveal-provider";
import { getPreferenceDefaults, normalizeLocale, normalizeTheme } from "@/lib/preferences";
import "./globals.css";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin"], style: ["normal", "italic"], axes: ["wdth"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME} – Le rap qui porte la foi | rapgospel.org`, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  // No title, description or canonical address for shared links here: every page would inherit the home page's. Next.js takes each page's own.
  openGraph: { siteName: SITE_NAME, type: "website", locale: "fr_FR" },
  twitter: { card: "summary" },
  verification: { google: "61v8zWfDwSxKTNaVJfGM5NK6o9qDOadVG9yVzuKi98g" }, // Google Search Console: proves the site is ours, keep it
  other: {
    google: "notranslate",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const fallback = getPreferenceDefaults();
  // The visitor's saved choice (mirrored in a cookie by PreferencesProvider) wins over the site default.
  const defaults = {
    ...fallback,
    locale: normalizeLocale(cookieStore.get("rg-lang")?.value, fallback.locale),
    theme: normalizeTheme(cookieStore.get("rg-theme")?.value, fallback.theme),
  };
  const initialUser = readSessionToken(cookieStore.get(AUTH_COOKIE_NAME)?.value);
  const initialHasBackendToken = Boolean(cookieStore.get(BACKEND_AUTH_COOKIE_NAME)?.value);

  return (
    <html
      lang={defaults.locale}
      className={defaults.theme === "dark" ? "dark" : undefined}
      translate="no"
      suppressHydrationWarning
    >
      <head>
        <link rel="preconnect" href="https://open.spotify.com" />
        <link rel="dns-prefetch" href="https://www.youtube-nocookie.com" />
      </head>
      <body className={`${inter.variable} ${geistMono.variable} ${archivo.variable} notranslate antialiased`} translate="no">
        <PreferencesProvider
          defaultLocale={defaults.locale}
          defaultTheme={defaults.theme}
          defaultCurrency={defaults.currency}
        >
          <ScrollRevealProvider>
            <AuthProvider initialUser={initialUser} initialHasBackendToken={initialHasBackendToken}>
              <InAppNotificationProvider>
                <PlayerProvider>
                  <RouteTransitionFeedback />
                  <RoutePrefetcher />
                  <VisitBeacon />
                  <GoogleTag />
                  <OfflineSupport />
                  <MobileTabBar />
                  <AppChoice />
                  {children}
                </PlayerProvider>
              </InAppNotificationProvider>
            </AuthProvider>
          </ScrollRevealProvider>
        </PreferencesProvider>
      </body>
    </html>
  );
}
