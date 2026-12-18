"use client";

import { EventManagementShell } from "@/components/events/event-management-shell";
import { usePreferences } from "@/components/ui/preferences-provider";
import { type SessionUser } from "@/lib/auth-constants";

type RecordingItem = {
  id: string;
  title: string;
  duration: string;
  size: string;
  source: "stream" | "upload";
  status: "ready" | "processing";
};

const recordings: RecordingItem[] = [];

export function EventRecordingsPage({ slug, user }: { slug: string; user: SessionUser }) {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";

  const copy = locale === "fr"
    ? { title: "Enregistrements", sub: "Gérez les replays et vidéos de votre événement.", upload: "Uploader un enregistrement", total: "Enregistrements", totalDuration: "Durée totale", ready: "Prêts", source: "Source", duration: "Durée", size: "Taille", statusReady: "Prêt", statusProcessing: "En traitement", download: "Télécharger", publish: "Publier", stream: "Stream auto", uploadLabel: "Upload" }
    : { title: "Recordings", sub: "Manage replays and videos from your event.", upload: "Upload recording", total: "Recordings", totalDuration: "Total duration", ready: "Ready", source: "Source", duration: "Duration", size: "Size", statusReady: "Ready", statusProcessing: "Processing", download: "Download", publish: "Publish", stream: "Auto stream", uploadLabel: "Upload" };

  const card = isDark ? "rounded-[1.75rem] border border-white/10 bg-zinc-950/85 p-6 md:p-8" : "rounded-[1.75rem] border border-stone-200 bg-white p-6 md:p-8";
  const innerCard = isDark ? "rounded-[1.25rem] border border-white/10 bg-black/35 p-4" : "rounded-[1.25rem] border border-stone-200 bg-stone-50 p-4";
  const subLabel = isDark ? "text-xs uppercase tracking-[0.18em] text-zinc-500" : "text-xs uppercase tracking-[0.18em] text-stone-400";
  const muted = isDark ? "text-zinc-400" : "text-stone-500";
  const mutedSm = isDark ? "text-zinc-500" : "text-stone-400";
  const uploadZone = isDark ? "flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-white/20 bg-white/3 px-6 py-10 text-center transition hover:border-white/35 hover:bg-white/5 cursor-pointer" : "flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-stone-300 bg-stone-50 px-6 py-10 text-center transition hover:border-stone-400 hover:bg-stone-100 cursor-pointer";

  return (
    <EventManagementShell slug={slug}>
      <div className="space-y-5">
        <div className={card}>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className={subLabel}>Recordings</p>
              <h2 className="mt-2 text-2xl font-black tracking-tight">{copy.title}</h2>
              <p className={`mt-1 text-sm ${muted}`}>{copy.sub}</p>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { label: copy.total, value: recordings.length },
            { label: copy.totalDuration, value: "1h 55m" },
            { label: copy.ready, value: recordings.filter((r) => r.status === "ready").length },
          ].map((s) => (
            <div key={s.label} className={innerCard}>
              <p className={subLabel}>{s.label}</p>
              <p className="mt-3 text-3xl font-black tracking-tight">{s.value}</p>
            </div>
          ))}
        </div>

        {/* Upload zone */}
        <div className={card}>
          <div className={uploadZone}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={`h-8 w-8 ${mutedSm}`}>
              <path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7" /><path d="M12 3v12" /><path d="m7 8 5-5 5 5" />
            </svg>
            <p className="text-sm font-semibold">{copy.upload}</p>
            <p className={`text-xs ${mutedSm}`}>MP4, MOV — max 5 GB</p>
            <input type="file" accept="video/*" className="sr-only" />
          </div>
        </div>

        {/* Recordings list */}
        <div className={card}>
          <div className="space-y-3">
            {recordings.map((rec) => (
              <div key={rec.id} className={`rounded-2xl p-4 ${isDark ? "border border-white/8 bg-black/20" : "border border-stone-200 bg-stone-50"}`}>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${isDark ? "border-white/15 bg-white/8 text-zinc-400" : "border-stone-300 bg-white text-stone-500"}`}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
                      <circle cx="12" cy="12" r="10" /><polygon points="10 8 16 12 10 16 10 8" fill="currentColor" stroke="none" />
                    </svg>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{rec.title}</p>
                    <p className={`text-xs ${mutedSm}`}>{rec.duration} · {rec.size} · {rec.source === "stream" ? copy.stream : copy.uploadLabel}</p>
                  </div>
                  <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${rec.status === "ready" ? (isDark ? "border-white/15 bg-white/8 text-zinc-300" : "border-stone-300 bg-stone-100 text-stone-600") : (isDark ? "border-blue-500/25 bg-blue-500/10 text-blue-400" : "border-blue-400 bg-blue-50 text-blue-700")}`}>
                    {rec.status === "ready" ? copy.statusReady : copy.statusProcessing}
                  </span>
                </div>
                {rec.status === "ready" && (
                  <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                    <button type="button" className={`w-full rounded-lg border px-3 py-2 text-xs font-semibold transition sm:w-auto ${isDark ? "border-white/10 text-zinc-400 hover:border-white/25 hover:text-white" : "border-stone-200 text-stone-500 hover:border-stone-400"}`}>{copy.download}</button>
                    <button type="button" className={isDark ? "w-full rounded-lg bg-white px-3 py-2 text-xs font-semibold text-black transition hover:bg-zinc-200 sm:w-auto" : "w-full rounded-lg bg-stone-950 px-3 py-2 text-xs font-semibold text-white transition hover:bg-stone-800 sm:w-auto"}>{copy.publish}</button>
                  </div>
                )}
              </div>
            ))}
            {recordings.length === 0 && (
              <p className={`rounded-2xl border p-4 text-sm ${isDark ? "border-white/10 bg-black/20 text-zinc-400" : "border-stone-200 bg-stone-50 text-stone-500"}`}>
                {locale === "fr"
                  ? "Aucun enregistrement n'est encore disponible. Cette liste sera remplie dès que l'API media sera branchée."
                  : "No recordings are available yet. This list will be populated once the media API is connected."}
              </p>
            )}
          </div>
        </div>
      </div>
    </EventManagementShell>
  );
}
