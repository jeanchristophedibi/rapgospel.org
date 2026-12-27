import { useSyncExternalStore } from "react";

// The visitor's answer about Google's cookies, kept on this device only. google-tag.tsx reads the same key before Google's code starts.
export const CONSENT_KEY = "rg-google-cookies";
export type Consent = "granted" | "denied";
/** "blocked": this browser keeps nothing, so nothing is asked and everything stays refused. "unknown": not read yet (server). */
export type ConsentState = Consent | "none" | "blocked" | "unknown";

declare global {
  interface Window { gtag?: (...command: unknown[]) => void }
}

const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };

let keepsNothing = false;

function read(): ConsentState {
  if (keepsNothing) return "blocked";
  try {
    const kept = localStorage.getItem(CONSENT_KEY);
    return kept === "granted" || kept === "denied" ? kept : "none";
  } catch {
    return "blocked";
  }
}

export const useConsent = () => useSyncExternalStore<ConsentState>(subscribe, read, () => "unknown");

/** Google sets its cookies on the widest domain it can: each parent domain has to be tried. */
function dropGoogleCookies() {
  const labels = location.hostname.split(".");
  const domains = ["", ...labels.map((_, i) => `; domain=${labels.slice(i).join(".")}`)];
  for (const name of document.cookie.split("; ").map((cookie) => cookie.split("=")[0]).filter((name) => name.startsWith("_gcl_"))) {
    for (const domain of domains) document.cookie = `${name}=; path=/; max-age=0${domain}`;
  }
  try { localStorage.removeItem("_gcl_ls"); } catch { /* storage closed: nothing there */ }
}

/** Keeps the answer, then tells Google. A yes that cannot be kept counts as a no: everything stays refused. */
export function answerConsent(answer: Consent) {
  try {
    localStorage.setItem(CONSENT_KEY, answer);
  } catch {
    answer = "denied";
    keepsNothing = true;
    try { localStorage.removeItem(CONSENT_KEY); } catch { /* storage closed: no earlier yes to remove */ }
  }
  window.gtag?.("consent", "update", { ad_storage: answer, analytics_storage: answer, ad_user_data: answer });
  if (answer === "denied") dropGoogleCookies();
  listeners.forEach((listener) => listener());
}
