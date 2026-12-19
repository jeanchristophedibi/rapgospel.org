"use client";

import { useEffect, useState } from "react";
import { usePreferences } from "@/components/ui/preferences-provider";

// Registers the service worker (public/sw.js) and tells visitors when they are browsing a saved copy.
export function OfflineSupport() {
  const { locale } = usePreferences();
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      if (process.env.NODE_ENV === "production") {
        void navigator.serviceWorker.register("/sw.js").catch(() => undefined);
      } else {
        // In dev the worker would serve stale chunks and env values: remove any left over.
        void navigator.serviceWorker.getRegistrations().then((list) => list.forEach((r) => void r.unregister()));
        void caches.keys().then((keys) => keys.filter((k) => k.startsWith("rg-")).forEach((k) => void caches.delete(k)));
      }
    }
    const update = () => setOffline(!navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  if (!offline) return null;

  return (
    <div role="status" className="pointer-events-none fixed inset-x-0 bottom-0 z-[130] flex justify-center px-4 pb-[calc(env(safe-area-inset-bottom)+1rem)]">
      <p className="rounded-full border border-white/15 bg-[#141414]/95 px-4 py-2 text-sm text-white shadow-lg">
        {locale === "fr" ? "Hors ligne : tu vois la dernière version enregistrée." : "Offline: you are seeing the last saved version."}
      </p>
    </div>
  );
}
