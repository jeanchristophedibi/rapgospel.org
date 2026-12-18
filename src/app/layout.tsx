import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Host_Grotesk } from "next/font/google";
import { ArtistRecommendationFab } from "@/components/artists/artist-recommendation-fab";
import { AuthProvider } from "@/components/auth/auth-provider";
import { UpcomingEventsPopup } from "@/components/events/upcoming-events-popup";
import { InAppNotificationProvider } from "@/components/notifications/in-app-notification-provider";
import { PlayerProvider } from "@/components/player/player-provider";
import { PreferencesProvider } from "@/components/ui/preferences-provider";
import { RouteTransitionFeedback } from "@/components/ui/route-transition-feedback";
import { AUTH_COOKIE_NAME, BACKEND_AUTH_COOKIE_NAME, readSessionToken } from "@/lib/auth-constants";
import { ScrollRevealProvider } from "@/components/ui/scroll-reveal-provider";
import { getPreferenceDefaults } from "@/lib/preferences";
import "./globals.css";

const hostGrotesk = Host_Grotesk({
  variable: "--font-host-grotesk",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "rapgospel.org",
  description: "Stream rapgospel.org.",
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
  const defaults = getPreferenceDefaults();
  const initialUser = readSessionToken(cookieStore.get(AUTH_COOKIE_NAME)?.value);
  const initialHasBackendToken = Boolean(cookieStore.get(BACKEND_AUTH_COOKIE_NAME)?.value);

  return (
    <html
      lang={defaults.locale}
      className={defaults.theme === "dark" ? "dark" : undefined}
      translate="no"
      suppressHydrationWarning
    >
      <body className={`${hostGrotesk.variable} notranslate antialiased`} translate="no">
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
                  {children}
                  <ArtistRecommendationFab fallbackVerse={process.env.VERSET ?? ""} />
                  <UpcomingEventsPopup />
                </PlayerProvider>
              </InAppNotificationProvider>
            </AuthProvider>
          </ScrollRevealProvider>
        </PreferencesProvider>
      </body>
    </html>
  );
}
