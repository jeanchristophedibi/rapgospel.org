"use client";

import { useState } from "react";
import { EventManagementShell } from "@/components/events/event-management-shell";
import { usePreferences } from "@/components/ui/preferences-provider";
import { type SessionUser } from "@/lib/auth-constants";

export function EventStreamingPage({ slug, user }: { slug: string; user: SessionUser }) {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({ platform: "youtube", streamKey: "", rtmpUrl: "rtmp://live.rapgospel.org/live", chatEnabled: true, recordEnabled: true });

  const copy = locale === "fr"
    ? { title: "Streaming live", sub: "Configurez la diffusion en direct de votre événement.", platform: "Plateforme", streamKey: "Cle de stream", rtmpUrl: "URL RTMP (serveur d'entree)", chatEnabled: "Activer le chat", recordEnabled: "Enregistrer automatiquement", save: "Enregistrer", saving: "Enregistre !", statusTitle: "État du stream", statusOffline: "Hors ligne", goLive: "Demarrer le live", viewers: "spectateurs", peak: "pic", info: "Copiez la clé de stream dans votre logiciel (OBS, Streamlabs, etc.) puis cliquez sur \"Demarrer le live\".", sectionLabel: "Live", youtube: "YouTube Live", custom: "RTMP personnalise" }
    : { title: "Live streaming", sub: "Configure the live broadcast of your event.", platform: "Platform", streamKey: "Stream key", rtmpUrl: "RTMP URL (ingest server)", chatEnabled: "Enable chat", recordEnabled: "Auto-record stream", save: "Save settings", saving: "Saved!", statusTitle: "Stream status", statusOffline: "Offline", goLive: "Go live", viewers: "viewers", peak: "peak", info: "Copy the stream key into your software (OBS, Streamlabs, etc.) then click \"Go live\".", sectionLabel: "Live", youtube: "YouTube Live", custom: "Custom RTMP" };

  const card = isDark ? "rounded-[1.75rem] border border-white/10 bg-zinc-950/85 p-6 md:p-8" : "rounded-[1.75rem] border border-stone-200 bg-white p-6 md:p-8";
  const inputClass = isDark ? "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-zinc-600 outline-none transition focus:border-white/30 font-mono" : "w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-950 placeholder-stone-400 outline-none transition focus:border-stone-400 font-mono";
  const labelClass = isDark ? "mb-1.5 block text-xs font-semibold uppercase tracking-[0.15em] text-zinc-400" : "mb-1.5 block text-xs font-semibold uppercase tracking-[0.15em] text-stone-500";
  const muted = isDark ? "text-zinc-400" : "text-stone-500";
  const mutedSm = isDark ? "text-zinc-500" : "text-stone-400";

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <EventManagementShell slug={slug}>
      <div className="space-y-5">
        <div className={card}>
          <p className={`text-xs uppercase tracking-[0.18em] ${mutedSm}`}>{copy.sectionLabel}</p>
          <h2 className="mt-2 text-2xl font-black tracking-tight">{copy.title}</h2>
          <p className={`mt-1 text-sm ${muted}`}>{copy.sub}</p>
        </div>

        {/* Status */}
        <div className={`${card} flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between`}>
          <div>
            <p className={`text-xs uppercase tracking-[0.18em] ${mutedSm}`}>{copy.statusTitle}</p>
            <div className="mt-2 flex items-center gap-2">
              <span className={`h-2.5 w-2.5 rounded-full ${isDark ? "bg-zinc-600" : "bg-stone-300"}`} />
              <span className="text-lg font-black">{copy.statusOffline}</span>
            </div>
            <p className={`mt-1 text-xs ${mutedSm}`}>0 {copy.viewers} · 0 {copy.peak}</p>
          </div>
          <button type="button" className={isDark ? "w-full rounded-xl bg-white px-5 py-3 text-sm font-semibold text-black transition hover:bg-zinc-200 sm:w-auto" : "w-full rounded-xl bg-stone-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-stone-800 sm:w-auto"}>
            {copy.goLive}
          </button>
        </div>

        {/* Config */}
        <form onSubmit={handleSave} className={`${card} space-y-5`}>
          <div>
            <label className={labelClass}>{copy.platform}</label>
            <select value={form.platform} onChange={(e) => setForm((f) => ({ ...f, platform: e.target.value }))} className={inputClass.replace("font-mono", "")}>
              <option value="youtube">{copy.youtube}</option>
              <option value="twitch">Twitch</option>
              <option value="instagram">Instagram Live</option>
              <option value="custom">{copy.custom}</option>
            </select>
          </div>
          <div>
            <label className={labelClass}>{copy.rtmpUrl}</label>
            <input type="text" value={form.rtmpUrl} onChange={(e) => setForm((f) => ({ ...f, rtmpUrl: e.target.value }))} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>{copy.streamKey}</label>
            <input type="password" value={form.streamKey} onChange={(e) => setForm((f) => ({ ...f, streamKey: e.target.value }))} placeholder="xxxx-xxxx-xxxx-xxxx" className={inputClass} />
          </div>
          <div className="space-y-3">
            <label className="flex cursor-pointer items-center gap-3">
              <input type="checkbox" checked={form.chatEnabled} onChange={(e) => setForm((f) => ({ ...f, chatEnabled: e.target.checked }))} className="h-4 w-4 rounded" />
              <span className={`text-sm ${muted}`}>{copy.chatEnabled}</span>
            </label>
            <label className="flex cursor-pointer items-center gap-3">
              <input type="checkbox" checked={form.recordEnabled} onChange={(e) => setForm((f) => ({ ...f, recordEnabled: e.target.checked }))} className="h-4 w-4 rounded" />
              <span className={`text-sm ${muted}`}>{copy.recordEnabled}</span>
            </label>
          </div>
          <p className={`rounded-xl border px-4 py-3 text-xs leading-6 ${isDark ? "border-white/10 text-zinc-500" : "border-stone-200 text-stone-400"}`}>{copy.info}</p>
          <button type="submit" className={isDark ? "w-full rounded-xl bg-white py-3 text-sm font-semibold text-black transition hover:bg-zinc-200" : "w-full rounded-xl bg-stone-950 py-3 text-sm font-semibold text-white transition hover:bg-stone-800"}>
            {saved ? copy.saving : copy.save}
          </button>
        </form>
      </div>
    </EventManagementShell>
  );
}
