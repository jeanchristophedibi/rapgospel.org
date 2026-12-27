import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Archivo, Geist_Mono, Inter } from "next/font/google";
import { PreferencesProvider } from "@/components/ui/preferences-provider";
import { GoogleTag } from "@/components/system/google-tag";
import { VisitBeacon } from "@/components/system/visit-beacon";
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
          <VisitBeacon />
          <GoogleTag />
          {children}
        </PreferencesProvider>
      </body>
    </html>
  );
}
