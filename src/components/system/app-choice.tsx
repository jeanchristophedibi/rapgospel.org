"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePreferences } from "@/components/ui/preferences-provider";

const WEB_APP = "https://app.rapgospel.org";

const FR = {
  title: "Où veux-tu continuer\u00a0?",
  web: ["Sur le web", "Dans ton navigateur"],
  mobile: "Sur mobile",
  iphone: "Ouvrir l’app, sans rien installer",
  android: "Installer l’app Android",
  computer: "Voir l’app Android et iPhone",
  close: "Fermer",
};
const EN: typeof FR = {
  title: "Where do you want to continue?",
  web: ["On the web", "In your browser"],
  mobile: "On mobile",
  iphone: "Open the app, nothing to install",
  android: "Get the Android app",
  computer: "See the Android and iPhone app",
  close: "Close",
};

function phoneSystem() {
  if (/Android/i.test(navigator.userAgent)) return "android";
  // An iPad says it is a Mac: only its touch screen tells them apart.
  if (/iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)) return "iphone";
  return "computer";
}

/**
 * Asks "web or mobile?" before following a link that carries data-app, the matching page of app.rapgospel.org.
 * Without JavaScript, or in a new tab, the link simply opens its web page.
 */
export function AppChoice() {
  const { locale, theme } = usePreferences();
  const c = locale === "fr" ? FR : EN;
  const isDark = theme === "dark";
  const dialog = useRef<HTMLDialogElement>(null);
  const [choice, setChoice] = useState<{ web: string; app: string; system: ReturnType<typeof phoneSystem> }>({ web: "/", app: "/", system: "computer" });

  useEffect(() => {
    const ask = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[data-app]") : null;
      if (!link) return;
      event.preventDefault();
      event.stopImmediatePropagation(); // while music plays, player-provider opens sign-in links in their own window: only after the choice
      setChoice({ web: link.getAttribute("href") ?? "/", app: link.dataset.app ?? "/", system: phoneSystem() });
      dialog.current?.showModal();
    };
    // On window, from the start: must run before RouteTransitionFeedback's and player-provider's own click listeners.
    window.addEventListener("click", ask, true);
    return () => window.removeEventListener("click", ask, true);
  }, []);

  // shortcut: the Android app has no artist space yet, so its phones get the web app too; remove once the published APK has one.
  const opensWebApp = choice.system === "iphone" || (choice.system === "android" && choice.app === "/espace");
  const close = () => dialog.current?.close();
  const option = "flex min-h-16 flex-col justify-center rounded-2xl px-5 py-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500";

  return (
    <dialog
      ref={dialog}
      aria-labelledby="app-choice-title"
      onClick={(event) => { if (event.target === event.currentTarget) close(); }}
      className={`m-auto w-[min(26rem,calc(100vw-2rem))] rounded-3xl border p-0 backdrop:bg-black/70 ${isDark ? "border-white/10 bg-[#1d1d1d] text-white" : "border-stone-300 bg-white text-stone-950"}`}
    >
      <div className="grid gap-3 p-6">
        <h2 id="app-choice-title" className="mb-2 text-lg font-bold text-balance">{c.title}</h2>
        {/* Android and computers go to the page that offers the download; an iPhone opens the web app at once. */}
        <Link prefetch={false} href={opensWebApp ? WEB_APP + choice.app : "/app"} onClick={close} className={`${option} bg-brand-500 hover:brightness-110`}>
          <b>{c.mobile}</b><span className="text-sm">{c[opensWebApp ? "iphone" : choice.system]}</span>
        </Link>
        <Link href={choice.web} prefetch={false} onClick={close} className={`${option} border ${isDark ? "border-white/20 hover:bg-white/10" : "border-stone-300 hover:bg-stone-100"}`}>
          <b>{c.web[0]}</b><span className={`text-sm ${isDark ? "text-zinc-400" : "text-stone-600"}`}>{c.web[1]}</span>
        </Link>
        <button type="button" onClick={close} className={`min-h-11 cursor-pointer text-sm font-semibold ${isDark ? "text-zinc-400 hover:text-white" : "text-stone-600 hover:text-stone-950"}`}>{c.close}</button>
      </div>
    </dialog>
  );
}
