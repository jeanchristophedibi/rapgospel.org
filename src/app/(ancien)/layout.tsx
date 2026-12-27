import { cookies } from "next/headers";
import { AuthProvider } from "@/components/auth/auth-provider";
import { InAppNotificationProvider } from "@/components/notifications/in-app-notification-provider";
import { PlayerProvider } from "@/components/player/player-provider";
import { RouteTransitionFeedback } from "@/components/ui/route-transition-feedback";
import { ScrollRevealProvider } from "@/components/ui/scroll-reveal-provider";
import { AppChoice } from "@/components/system/app-choice";
import { MobileTabBar } from "@/components/system/mobile-tab-bar";
import { OfflineSupport } from "@/components/system/offline-support";
import { RoutePrefetcher } from "@/components/system/route-prefetcher";
import { AUTH_COOKIE_NAME, BACKEND_AUTH_COOKIE_NAME } from "@/lib/auth-constants";
import { readSessionToken } from "@/lib/session";

/** Les pages d'avant le nouveau site, avec ce dont elles ont besoin : connexion, lecteur, barre du bas.
 *  On les sort d'ici lot après lot ; ce dossier disparaît quand il est vide. */
export default async function AncienLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const initialUser = readSessionToken(cookieStore.get(AUTH_COOKIE_NAME)?.value);
  const initialHasBackendToken = Boolean(cookieStore.get(BACKEND_AUTH_COOKIE_NAME)?.value);
  return (
    <ScrollRevealProvider>
      <AuthProvider initialUser={initialUser} initialHasBackendToken={initialHasBackendToken}>
        <InAppNotificationProvider>
          <PlayerProvider>
            <RouteTransitionFeedback />
            <RoutePrefetcher />
            <OfflineSupport />
            <MobileTabBar />
            <AppChoice />
            {children}
          </PlayerProvider>
        </InAppNotificationProvider>
      </AuthProvider>
    </ScrollRevealProvider>
  );
}
