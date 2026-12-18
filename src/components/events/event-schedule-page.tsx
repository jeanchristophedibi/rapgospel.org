"use client";

import { useState } from "react";
import { EventManagementShell } from "@/components/events/event-management-shell";
import { usePreferences } from "@/components/ui/preferences-provider";
import { type SessionUser } from "@/lib/auth-constants";

const slots = [
  { id: 1, time: "19:00", duration: "30 min", title: "Ouverture des portes", speaker: "", type: "logistics" },
  { id: 2, time: "19:30", duration: "45 min", title: "Set d'ouverture — KDO", speaker: "KDO", type: "performance" },
  { id: 3, time: "20:15", duration: "60 min", title: "Concert principal — Deborah M", speaker: "Deborah M", type: "performance" },
  { id: 4, time: "21:15", duration: "15 min", title: "Pause", speaker: "", type: "break" },
  { id: 5, time: "21:30", duration: "45 min", title: "Finale — Judah Wave", speaker: "Judah Wave", type: "performance" },
];

const typeColors: Record<string, { dark: string; light: string }> = {
  performance: { dark: "border-white/15 bg-white/8 text-zinc-300", light: "border-stone-300 bg-stone-100 text-stone-600" },
  logistics: { dark: "border-blue-500/25 bg-blue-500/10 text-blue-400", light: "border-blue-400 bg-blue-50 text-blue-700" },
  break: { dark: "border-white/10 bg-black/20 text-zinc-600", light: "border-stone-200 bg-stone-100 text-stone-400" },
};

export function EventSchedulePage({ slug, user }: { slug: string; user: SessionUser }) {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";
  const [showForm, setShowForm] = useState(false);
  const [newSlot, setNewSlot] = useState({ time: "", duration: "30 min", title: "", speaker: "" });

  const copy = locale === "fr"
    ? { title: "Programme", sub: "Gérez les sessions et le déroulé de votre événement.", add: "Ajouter une session", timeLabel: "Heure", durationLabel: "Durée", titleLabel: "Titre de la session", speakerLabel: "Intervenant / Artiste", save: "Ajouter", cancel: "Annuler" }
    : { title: "Schedule", sub: "Manage sessions and the running order of your event.", add: "Add session", timeLabel: "Time", durationLabel: "Duration", titleLabel: "Session title", speakerLabel: "Speaker / Artist", save: "Add", cancel: "Cancel" };

  const card = isDark ? "rounded-[1.75rem] border border-white/10 bg-zinc-950/85 p-6 md:p-8" : "rounded-[1.75rem] border border-stone-200 bg-white p-6 md:p-8";
  const inputClass = isDark ? "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-zinc-600 outline-none transition focus:border-white/30" : "w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-950 placeholder-stone-400 outline-none transition focus:border-stone-400";
  const labelClass = isDark ? "mb-1.5 block text-xs font-semibold uppercase tracking-[0.15em] text-zinc-400" : "mb-1.5 block text-xs font-semibold uppercase tracking-[0.15em] text-stone-500";
  const muted = isDark ? "text-zinc-400" : "text-stone-500";
  const mutedSm = isDark ? "text-zinc-500" : "text-stone-400";

  return (
    <EventManagementShell slug={slug}>
      <div className="space-y-5">
        <div className={card}>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className={`text-xs uppercase tracking-[0.18em] ${mutedSm}`}>Schedule</p>
              <h2 className="mt-2 text-2xl font-black tracking-tight">{copy.title}</h2>
              <p className={`mt-1 text-sm ${muted}`}>{copy.sub}</p>
            </div>
            <button type="button" onClick={() => setShowForm(true)} className={isDark ? "w-full shrink-0 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-black transition hover:bg-zinc-200 sm:w-auto" : "w-full shrink-0 rounded-xl bg-stone-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-stone-800 sm:w-auto"}>
              + {copy.add}
            </button>
          </div>
        </div>

        {showForm && (
          <div className={card}>
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>{copy.timeLabel}</label>
                  <input type="time" value={newSlot.time} onChange={(e) => setNewSlot((s) => ({ ...s, time: e.target.value }))} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>{copy.durationLabel}</label>
                  <input type="text" value={newSlot.duration} onChange={(e) => setNewSlot((s) => ({ ...s, duration: e.target.value }))} placeholder="30 min" className={inputClass} />
                </div>
              </div>
              <div>
                <label className={labelClass}>{copy.titleLabel}</label>
                <input type="text" value={newSlot.title} onChange={(e) => setNewSlot((s) => ({ ...s, title: e.target.value }))} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>{copy.speakerLabel}</label>
                <input type="text" value={newSlot.speaker} onChange={(e) => setNewSlot((s) => ({ ...s, speaker: e.target.value }))} className={inputClass} />
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <button type="button" onClick={() => setShowForm(false)} className={isDark ? "w-full flex-1 rounded-xl bg-white py-3 text-sm font-semibold text-black transition hover:bg-zinc-200 sm:w-auto" : "w-full flex-1 rounded-xl bg-stone-950 py-3 text-sm font-semibold text-white transition hover:bg-stone-800 sm:w-auto"}>{copy.save}</button>
                <button type="button" onClick={() => setShowForm(false)} className={`w-full rounded-xl border px-5 py-3 text-sm font-semibold transition sm:w-auto ${isDark ? "border-white/15 text-zinc-300 hover:border-white/30" : "border-stone-300 text-stone-600 hover:border-stone-500"}`}>{copy.cancel}</button>
              </div>
            </div>
          </div>
        )}

        <div className={card}>
          <div className="relative space-y-0 pl-6">
            <div className={`absolute left-2 top-0 h-full w-px ${isDark ? "bg-white/10" : "bg-stone-200"}`} />
            {slots.map((slot) => {
              const sc = typeColors[slot.type];
              return (
                <div key={slot.id} className="relative pb-5">
                  <div className={`absolute -left-4 top-1 h-2.5 w-2.5 rounded-full border-2 ${isDark ? "border-black bg-zinc-500" : "border-stone-100 bg-stone-400"}`} />
                  <div className={`ml-2 rounded-2xl p-4 ${isDark ? "border border-white/8 bg-black/20" : "border border-stone-200 bg-stone-50"}`}>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold">{slot.time}</span>
                      <span className={`text-xs ${mutedSm}`}>·</span>
                      <span className={`text-xs ${mutedSm}`}>{slot.duration}</span>
                      <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${isDark ? sc.dark : sc.light}`}>{slot.type}</span>
                    </div>
                    <p className="mt-1 text-sm font-semibold">{slot.title}</p>
                    {slot.speaker && <p className={`text-xs ${mutedSm}`}>@{slot.speaker}</p>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </EventManagementShell>
  );
}
