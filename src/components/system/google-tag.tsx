"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";

// Runs before gtm.js, which reads these commands in order: a consent default sent later would be ignored.
// Ad measurement stays on. Personal data (e-mail, phone…) for ads and personalised ads are refused.
const SETUP = `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('consent', 'default', { ad_user_data: 'denied', ad_personalization: 'denied' });
gtag('js', new Date());`;

/** Google Ads tag, on every page except the player shown inside other sites and the e-mail unsubscribe link, whose address holds a personal key. */
export function GoogleTag() {
  const pathname = usePathname();
  if (pathname.startsWith("/embed") || pathname.startsWith("/annonces/couper")) return null;

  return (
    <>
      <Script id="google-tag-setup">{SETUP}</Script>
      <Script id="google-tag" src="https://www.googletagmanager.com/gtm.js?id=GTM-MFC3SPTW" />
    </>
  );
}
