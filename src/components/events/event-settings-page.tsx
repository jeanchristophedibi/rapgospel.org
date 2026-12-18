"use client";

import { useState } from "react";
import { EventManagementShell } from "@/components/events/event-management-shell";
import { usePreferences } from "@/components/ui/preferences-provider";
import { type SessionUser } from "@/lib/auth-constants";

export function EventSettingsPage({ slug, user }: { slug: string; user: SessionUser }) {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({ visibility: "public", commentEnabled: true, guestlist: false, maxCapacity: "350" });

  const copy = locale === "fr"
    ? {
        title: "Paramètres", sub: "Configurez la visibilité, les accès et les options avancées de votre événement.",
        visibility: "Visibilité", public: "Public", unlisted: "Non répertorié", private: "Privé",
        commentEnabled: "Autoriser les commentaires", guestlist: "Activer la liste d'invités",
        maxCapacity: "Capacité maximale", save: "Enregistrer", saving: "Enregistré !",
        dangerTitle: "Zone de danger", cancelEvent: "Annuler l'événement", deleteEvent: "Supprimer l'événement",
        cancelWarning: "L'annulation notifiera tous les participants et remboursera les billets.", deleteWarning: "La suppression est irréversible. Toutes les données seront effacées.",
      }
    : {
        title: "Settings", sub: "Configure the visibility, access, and advanced options for your event.",
        visibility: "Visibility", public: "Public", unlisted: "Unlisted", private: "Private",
        commentEnabled: "Allow comments", guestlist: "Enable guest list",
        maxCapacity: "Max capacity", save: "Save settings", saving: "Saved!",
        dangerTitle: "Danger zone", cancelEvent: "Cancel event", deleteEvent: "Delete event",
        cancelWarning: "Cancelling will notify all attendees and trigger refunds.", deleteWarning: "Deletion is irreversible. All data will be permanently removed.",
      };

  const card = isDark ? "rounded-[1.75rem] border border-white/10 bg-zinc-950/85 p-6 md:p-8" : "rounded-[1.75rem] border border-stone-200 bg-white p-6 md:p-8";
  const inputClass = isDark ? "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-zinc-600 outline-none transition focus:border-white/30" : "w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-950 placeholder-stone-400 outline-none transition focus:border-stone-400";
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
          <p className={`text-xs uppercase tracking-[0.18em] ${mutedSm}`}>Settings</p>
          <h2 className="mt-2 text-2xl font-black tracking-tight">{copy.title}</h2>
          <p className={`mt-1 text-sm ${muted}`}>{copy.sub}</p>
        </div>

        <form onSubmit={handleSave} className={`${card} space-y-6`}>
          {/* Visibility */}
          <div>
            <label className={labelClass}>{copy.visibility}</label>
            <div className={`flex flex-col gap-1 rounded-2xl border p-1 sm:flex-row ${isDark ? "border-white/10 bg-white/5" : "border-stone-200 bg-stone-50"}`}>
              {[
                { value: "public", label: copy.public },
                { value: "unlisted", label: copy.unlisted },
                { value: "private", label: copy.private },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, visibility: opt.value }))}
                  className={`flex-1 rounded-xl px-3 py-2 text-xs font-semibold transition ${form.visibility === opt.value ? (isDark ? "bg-white/20 text-white" : "bg-white text-stone-950 shadow-sm") : `${muted} hover:opacity-80`}`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Max capacity */}
          <div>
            <label className={labelClass}>{copy.maxCapacity}</label>
            <input type="number" min="1" value={form.maxCapacity} onChange={(e) => setForm((f) => ({ ...f, maxCapacity: e.target.value }))} className={inputClass} />
          </div>

          {/* Toggles */}
          <div className="space-y-3">
            <label className="flex cursor-pointer items-center gap-3">
              <input type="checkbox" checked={form.commentEnabled} onChange={(e) => setForm((f) => ({ ...f, commentEnabled: e.target.checked }))} className="h-4 w-4 rounded" />
              <span className={`text-sm ${muted}`}>{copy.commentEnabled}</span>
            </label>
            <label className="flex cursor-pointer items-center gap-3">
              <input type="checkbox" checked={form.guestlist} onChange={(e) => setForm((f) => ({ ...f, guestlist: e.target.checked }))} className="h-4 w-4 rounded" />
              <span className={`text-sm ${muted}`}>{copy.guestlist}</span>
            </label>
          </div>

          <button type="submit" className={isDark ? "w-full rounded-xl bg-white py-3 text-sm font-semibold text-black transition hover:bg-zinc-200" : "w-full rounded-xl bg-stone-950 py-3 text-sm font-semibold text-white transition hover:bg-stone-800"}>
            {saved ? copy.saving : copy.save}
          </button>
        </form>

        {/* Danger zone */}
        <div className={`rounded-2xl border p-6 space-y-4 ${isDark ? "border-red-500/20 bg-red-500/5" : "border-red-200 bg-red-50"}`}>
          <p className={`text-xs font-semibold uppercase tracking-[0.15em] ${isDark ? "text-red-400" : "text-red-600"}`}>{copy.dangerTitle}</p>
          <div className={`rounded-xl border p-4 ${isDark ? "border-red-500/15" : "border-red-200"}`}>
            <p className={`text-sm font-semibold ${isDark ? "text-red-300" : "text-red-700"}`}>{copy.cancelEvent}</p>
            <p className={`mt-1 text-xs ${isDark ? "text-red-400/70" : "text-red-500"}`}>{copy.cancelWarning}</p>
            <button type="button" className={`mt-3 w-full rounded-xl border px-4 py-2 text-sm font-semibold transition sm:w-auto ${isDark ? "border-red-500/30 text-red-400 hover:bg-red-500/10" : "border-red-300 text-red-600 hover:bg-red-100"}`}>
              {copy.cancelEvent}
            </button>
          </div>
          <div className={`rounded-xl border p-4 ${isDark ? "border-red-500/15" : "border-red-200"}`}>
            <p className={`text-sm font-semibold ${isDark ? "text-red-300" : "text-red-700"}`}>{copy.deleteEvent}</p>
            <p className={`mt-1 text-xs ${isDark ? "text-red-400/70" : "text-red-500"}`}>{copy.deleteWarning}</p>
            <button type="button" className={`mt-3 w-full rounded-xl border px-4 py-2 text-sm font-semibold transition sm:w-auto ${isDark ? "border-red-500/30 text-red-400 hover:bg-red-500/10" : "border-red-300 text-red-600 hover:bg-red-100"}`}>
              {copy.deleteEvent}
            </button>
          </div>
        </div>
      </div>
    </EventManagementShell>
  );
}
