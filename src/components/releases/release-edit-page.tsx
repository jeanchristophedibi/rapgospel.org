"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { NavbarSection } from "@/components/sections/navbar-section";
import { FooterSection } from "@/components/sections/footer-section";
import { usePreferences } from "@/components/ui/preferences-provider";
import { type SessionUser } from "@/lib/auth-constants";
import type { Track } from "@/data/home-data";
import { mapTrackListItem } from "@/lib/api/tracks";
import { listenerFetch } from "@/lib/api-base-url";

const RELEASE_TYPES = ["Single", "EP", "Album", "Mixtape", "Live"];

export function ReleaseEditPage({ slug, user }: { slug: string; user: SessionUser }) {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";

  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({ title: "", type: "EP", description: "", releaseDate: "2025-11-01", price: "0" });
  const [selectedTracks, setSelectedTracks] = useState<Array<Track["id"]>>([]);
  const [availableTracks, setAvailableTracks] = useState<Track[]>([]);

  useEffect(() => {
    const base = process.env.NEXT_PUBLIC_RAPGOSPEL_API_URL?.replace(/\/+$/, "") ?? "";
    if (!base) return;
    listenerFetch(`${base}/tracks?per_page=20`, { headers: { Accept: "application/json" } })
      .then((r) => r.json() as Promise<Record<string, unknown>>)
      .then((p) => {
        const list = Array.isArray(p.data) ? p.data : [];
        setAvailableTracks(list.map(mapTrackListItem));
      })
      .catch(() => {});
  }, []);

  const copy = locale === "fr"
    ? {
        back: "Retour",
        label: "Modifier la sortie",
        title: "Modifier la sortie",
        sub: "Mettez à jour les informations de votre release.",
        titleField: "Titre",
        type: "Type",
        description: "Description",
        releaseDate: "Date de sortie",
        price: "Prix (€)",
        coverImage: "Image de couverture",
        changeCover: "Changer l'image",
        tracksTitle: "Morceaux",
        add: "Ajouter",
        added: "Retiré",
        save: "Enregistrer",
        saving: "Enregistré !",
        delete: "Supprimer cette sortie",
        deleteWarning: "Cette action est irréversible.",
      }
    : {
        back: "Back",
        label: "Edit release",
        title: "Edit release",
        sub: "Update the details of your release.",
        titleField: "Title",
        type: "Type",
        description: "Description",
        releaseDate: "Release date",
        price: "Price (€)",
        coverImage: "Cover image",
        changeCover: "Change image",
        tracksTitle: "Tracks",
        add: "Add",
        added: "Remove",
        save: "Save changes",
        saving: "Saved!",
        delete: "Delete release",
        deleteWarning: "This action cannot be undone.",
      };

  const card = isDark
    ? "rounded-[1.75rem] border border-white/10 bg-zinc-950/85 p-6 md:p-8"
    : "rounded-[1.75rem] border border-stone-200 bg-white p-6 md:p-8";

  const inputClass = isDark
    ? "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-zinc-600 outline-none transition focus:border-white/30"
    : "w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-950 placeholder-stone-400 outline-none transition focus:border-stone-400";

  const labelClass = isDark
    ? "mb-1.5 block text-xs font-semibold uppercase tracking-[0.15em] text-zinc-400"
    : "mb-1.5 block text-xs font-semibold uppercase tracking-[0.15em] text-stone-500";

  const muted = isDark ? "text-zinc-400" : "text-stone-500";
  const mutedSm = isDark ? "text-zinc-500" : "text-stone-400";

  function toggleTrack(id: Track["id"]) {
    setSelectedTracks((p) => p.includes(id) ? p.filter((t) => t !== id) : [...p, id]);
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <main className={isDark ? "min-h-screen bg-black pb-24 text-white" : "min-h-screen bg-stone-100 pb-24 text-stone-950"}>
      <NavbarSection />

      <section className="px-4 py-10 sm:px-8">
        <div className="mx-auto max-w-3xl space-y-6">

          <Link href={`/releases/${slug}`} className={`inline-flex items-center gap-1.5 text-sm transition ${isDark ? "text-zinc-400 hover:text-white" : "text-stone-500 hover:text-stone-950"}`}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-3.5 w-3.5"><path d="m15 18-6-6 6-6" /></svg>
            {copy.back}
          </Link>

          <div className={card}>
            <p className={`text-xs uppercase tracking-[0.2em] ${mutedSm}`}>{copy.label}</p>
            <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">{form.title}</h1>
            <p className={`mt-2 text-sm ${muted}`}>{copy.sub}</p>
            <p className={`mt-4 text-xs ${mutedSm}`}>@{user.name} · {user.role}</p>
          </div>

          <form onSubmit={handleSave} className="space-y-5">

            <div className={card}>
              <label className={labelClass}>{copy.coverImage}</label>
              <div className={`flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed px-6 py-8 text-center transition cursor-pointer ${isDark ? "border-white/20 bg-white/3 hover:border-white/35 hover:bg-white/5" : "border-stone-300 bg-stone-50 hover:border-stone-400 hover:bg-stone-100"}`}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={`h-7 w-7 ${mutedSm}`}>
                  <rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="m21 15-5-5L5 21" />
                </svg>
                <p className="text-sm font-semibold">{copy.changeCover}</p>
                <input type="file" accept="image/*" className="sr-only" />
              </div>
            </div>

            <div className={card}>
              <div className="space-y-5">
                <div>
                  <label className={labelClass}>{copy.titleField}</label>
                  <input required type="text" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} className={inputClass} />
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className={labelClass}>{copy.type}</label>
                    <select value={form.type} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))} className={inputClass}>
                      {RELEASE_TYPES.map((t) => <option key={t}>{t}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>{copy.releaseDate}</label>
                    <input type="date" value={form.releaseDate} onChange={(e) => setForm((f) => ({ ...f, releaseDate: e.target.value }))} className={inputClass} />
                  </div>
                </div>
                <div>
                  <label className={labelClass}>{copy.price}</label>
                  <input type="number" min="0" step="0.5" value={form.price} onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>{copy.description}</label>
                  <textarea rows={4} value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} className={`${inputClass} resize-none`} />
                </div>
              </div>
            </div>

            <div className={card}>
              <label className={labelClass}>{copy.tracksTitle}</label>
              <div className="mt-3 space-y-2">
                {availableTracks.map((track) => {
                  const selected = selectedTracks.includes(track.id);
                  return (
                    <div key={track.id} className={`flex items-center gap-3 rounded-2xl p-3 ${isDark ? "border border-white/8" : "border border-stone-200"}`}>
                      <div className="h-10 w-10 shrink-0 overflow-hidden rounded-xl">
                        <img src={track.cover_url.small} alt={track.title} className="h-full w-full object-cover" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">{track.title}</p>
                        <p className={`truncate text-xs ${mutedSm}`}>@{track.user.username}</p>
                      </div>
                      <button type="button" onClick={() => toggleTrack(track.id)} className={`shrink-0 rounded-lg border px-3 py-2 text-xs font-semibold transition ${selected ? (isDark ? "border-white/30 bg-white/15 text-white" : "border-stone-500 bg-stone-950 text-white") : (isDark ? "border-white/10 text-zinc-400 hover:border-white/25 hover:text-white" : "border-stone-200 text-stone-500 hover:border-stone-400 hover:text-stone-950")}`}>
                        {selected ? copy.added : copy.add}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            <button type="submit" className={isDark ? "w-full rounded-xl bg-white py-4 text-sm font-semibold text-black transition hover:bg-zinc-200 active:scale-95" : "w-full rounded-xl bg-stone-950 py-4 text-sm font-semibold text-white transition hover:bg-stone-800 active:scale-95"}>
              {saved ? copy.saving : copy.save}
            </button>
          </form>

          <div className={`rounded-2xl border p-5 sm:p-6 ${isDark ? "border-red-500/20 bg-red-500/5" : "border-red-200 bg-red-50"}`}>
            <p className={`text-xs font-semibold uppercase tracking-[0.15em] ${isDark ? "text-red-400" : "text-red-600"}`}>Danger zone</p>
            <p className={`mt-2 text-sm ${isDark ? "text-red-300" : "text-red-700"}`}>{copy.deleteWarning}</p>
            <button type="button" className={`mt-4 w-full rounded-xl border px-4 py-2.5 text-sm font-semibold transition sm:w-auto ${isDark ? "border-red-500/30 text-red-400 hover:bg-red-500/10" : "border-red-300 text-red-600 hover:bg-red-100"}`}>
              {copy.delete}
            </button>
          </div>

        </div>
      </section>

      <FooterSection />
    </main>
  );
}
