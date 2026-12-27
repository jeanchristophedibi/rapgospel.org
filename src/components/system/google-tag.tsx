"use client";

import Link from "next/link";
import Script from "next/script";
import { usePathname } from "next/navigation";
import { usePreferences } from "@/components/ui/preferences-provider";
import { answerConsent, CONSENT_KEY, useConsent } from "@/lib/consent";

// Runs before gtm.js, which reads these commands in order: a consent default sent later would be ignored.
// Cookies, and the use of the visit's data to measure our ads, wait for the visitor's yes: without ad_user_data Google sets no cookie. Personalised ads stay refused whatever the answer.
const SETUP = `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
(function(){
  var answer = 'denied';
  try { if (localStorage.getItem('${CONSENT_KEY}') === 'granted') answer = 'granted'; } catch (e) {}
  gtag('consent', 'default', { ad_storage: answer, analytics_storage: answer, ad_user_data: answer, ad_personalization: 'denied' });
})();
gtag('js', new Date());`;

const FR = {
  label: "Cookies de Google",
  text: "Google Ads peut-il poser des cookies et utiliser les données de ta visite pour mesurer nos pubs ?",
  more: "En savoir plus",
  refuse: "Refuser",
  accept: "Accepter",
  now: { granted: "Tu as accepté les cookies de Google Ads.", denied: "Tu as refusé les cookies de Google Ads.", none: "Tu n’as pas encore répondu : les cookies de Google Ads sont refusés.", blocked: "Ton navigateur bloque l’enregistrement : les cookies de Google Ads restent refusés." },
};
const EN: typeof FR = {
  label: "Google cookies",
  text: "May Google Ads set cookies and use the data of your visit to measure our ads?",
  more: "Learn more",
  refuse: "Refuse",
  accept: "Accept",
  now: { granted: "You accepted Google Ads cookies.", denied: "You refused Google Ads cookies.", none: "You have not answered yet: Google Ads cookies are refused.", blocked: "Your browser blocks storage: Google Ads cookies stay refused." },
};

/** Google Ads tag and its cookie question, on every page except the player shown inside other sites and the e-mail unsubscribe link, whose address holds a personal key. */
export function GoogleTag() {
  const pathname = usePathname();
  if (pathname.startsWith("/embed") || pathname.startsWith("/annonces/couper")) return null;

  return (
    <>
      <Script id="google-tag-setup">{SETUP}</Script>
      <Script id="google-tag" src="https://www.googletagmanager.com/gtm.js?id=GTM-MFC3SPTW" />
      <ConsentBanner />
    </>
  );
}

function Answers() {
  const { locale, theme } = usePreferences();
  const c = locale === "fr" ? FR : EN;
  const consent = useConsent();
  // The same look for both: neither answer is pushed.
  const button = `min-h-11 flex-1 cursor-pointer rounded-full border px-5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 ${theme === "dark" ? "border-white/40 text-white hover:bg-white/10" : "border-stone-500 text-stone-950 hover:bg-stone-100"}`;

  return (
    <div className="mt-3 flex max-w-sm gap-2">
      <button type="button" aria-pressed={consent === "denied"} onClick={() => answerConsent("denied")} className={button}>{c.refuse}</button>
      <button type="button" aria-pressed={consent === "granted"} onClick={() => answerConsent("granted")} className={button}>{c.accept}</button>
    </div>
  );
}

/** Its place on each screen size is in globals.css (.rg-consent, .rg-consent-home). */
function ConsentBanner() {
  const { locale, theme } = usePreferences();
  const c = locale === "fr" ? FR : EN;
  const home = usePathname() === "/";
  if (useConsent() !== "none") return null;

  return (
    <section
      aria-label={c.label}
      className={`rg-consent ${home ? "rg-consent-home" : ""} [view-transition-name:rg-consent] fixed z-30 rounded-2xl border p-3 shadow-xl shadow-black/40 md:p-4 ${theme === "dark" ? "border-white/15 bg-[#1d1d1d] text-white" : "border-stone-300 bg-white text-stone-950"}`}
    >
      <p className="text-sm">{c.text} <Link href="/cookies" className="font-semibold underline underline-offset-4">{c.more}</Link></p>
      <Answers />
    </section>
  );
}

/** On the cookie page: the answer given, and the two buttons to change it. */
export function ConsentChoice() {
  const { locale } = usePreferences();
  const consent = useConsent();
  const now = (locale === "fr" ? FR : EN).now;

  return (
    <div className="mt-4">
      <p role="status" className="min-h-5 text-sm font-semibold">{consent === "unknown" ? null : now[consent]}</p>
      {consent === "blocked" ? null : <Answers />}
    </div>
  );
}
