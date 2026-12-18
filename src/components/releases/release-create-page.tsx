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

export function ReleaseCreatePage({ user }: { user: SessionUser }) {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";

  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({ title: "", type: RELEASE_TYPES[0], description: "", releaseDate: "", price: "0" });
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
        back: "Sorties",
        label: "Artiste",
        title: "Créer une sortie",
        sub: "Regroupez vos morceaux en single, EP ou album et publiez-les sur la plateforme.",
        titleField: "Titre de la sortie",
        titlePlaceholder: "Nom de votre release...",
        type: "Type",
        description: "Description",
        descPlaceholder: "Parlez de cette sortie...",
        releaseDate: "Date de sortie",
        price: "Prix (€) — 0 pour gratuit",
        coverImage: "Image de couverture",
        uploadCover: "Choisir une image",
        imageFormats: "JPG, PNG — min 1400×1400px",
        tracksTitle: "Morceaux inclus",
        add: "Ajouter",
        added: "Retiré",
        publish: "Publier la sortie",
        success: "Sortie soumise",
        successSub: "Votre sortie est en cours de traitement. Elle sera visible sur la page des releases sous peu.",
        newRelease: "Créer une autre sortie",
        browse: "Voir les sorties",
      }
    : {
        back: "Releases",
        label: "Artist",
        title: "Create a release",
        sub: "Bundle your tracks into a single, EP, or album and publish them on the platform.",
        titleField: "Release title",
        titlePlaceholder: "Your release name...",
        type: "Type",
        description: "Description",
        descPlaceholder: "Tell us about this release...",
        releaseDate: "Release date",
        price: "Price (€) — 0 for free",
        coverImage: "Cover image",
        uploadCover: "Choose image",
        imageFormats: "JPG, PNG — min 1400×1400px",
        tracksTitle: "Included tracks",
        add: "Add",
        added: "Remove",
        publish: "Publish release",
        success: "Release submitted",
        successSub: "Your release is being processed. It will appear on the releases page shortly.",
        newRelease: "Create another release",
        browse: "Browse releases",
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

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitted(true);
  }

  return (
    <main className={isDark ? "min-h-screen bg-black text-white" : "min-h-screen bg-stone-100 text-stone-950"}>
      <NavbarSection />

      <section className="px-4 py-10 sm:px-8">
        <div className="mx-auto max-w-3xl space-y-6">

          <Link href="/releases" className={`inline-flex items-center gap-1.5 text-sm transition ${isDark ? "text-zinc-400 hover:text-white" : "text-stone-500 hover:text-stone-950"}`}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-3.5 w-3.5"><path d="m15 18-6-6 6-6" /></svg>
            {copy.back}
          </Link>

          <div className={card}>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className={`text-xs uppercase tracking-[0.2em] ${mutedSm}`}>{copy.label}</p>
                <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">{copy.title}</h1>
                <p className={`mt-2 text-sm ${muted}`}>{copy.sub}</p>
              </div>
              <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border ${isDark ? "border-white/15 bg-white/8 text-zinc-300" : "border-stone-300 bg-stone-100 text-stone-600"}`}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-6 w-6">
                  <circle cx="12" cy="12" r="10" /><circle cx="12" cy="12" r="3" />
                </svg>
              </div>
            </div>
            <p className={`mt-4 text-xs ${mutedSm}`}>@{user.name} · {user.role}</p>
          </div>

          {submitted ? (
            <div className={`${card} text-center`}>
              <div className={`mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full border ${isDark ? "border-white/10 bg-white/5 text-zinc-300" : "border-stone-200 bg-stone-50 text-stone-600"}`}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" className="h-7 w-7"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
              </div>
              <h2 className="text-2xl font-black tracking-tight">{copy.success}</h2>
              <p className={`mt-3 text-sm ${muted}`}>{copy.successSub}</p>
              <div className="mt-8 flex flex-col gap-3">
                <button type="button" onClick={() => { setSubmitted(false); setForm({ title: "", type: RELEASE_TYPES[0], description: "", releaseDate: "", price: "0" }); setSelectedTracks([]); }} className={isDark ? "rounded-xl bg-white py-3 text-sm font-semibold text-black transition hover:bg-zinc-200" : "rounded-xl bg-stone-950 py-3 text-sm font-semibold text-white transition hover:bg-stone-800"}>
                  {copy.newRelease}
                </button>
                <Link href="/releases" className={`rounded-xl border py-3 text-sm font-semibold transition ${isDark ? "border-white/15 text-zinc-300 hover:border-white/30" : "border-stone-300 text-stone-600 hover:border-stone-500"}`}>
                  {copy.browse}
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">

              {/* Cover */}
              <div className={card}>
                <label className={labelClass}>{copy.coverImage}</label>
                <div className={`flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed px-6 py-10 text-center transition cursor-pointer ${isDark ? "border-white/20 bg-white/3 hover:border-white/35 hover:bg-white/5" : "border-stone-300 bg-stone-50 hover:border-stone-400 hover:bg-stone-100"}`}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={`h-8 w-8 ${mutedSm}`}>
                    <rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="m21 15-5-5L5 21" />
                  </svg>
                  <p className="text-sm font-semibold">{copy.uploadCover}</p>
                  <p className={`text-xs ${mutedSm}`}>{copy.imageFormats}</p>
                  <input type="file" accept="image/*" className="sr-only" />
                </div>
              </div>

              {/* Info */}
              <div className={card}>
                <div className="space-y-5">
                  <div>
                    <label className={labelClass}>{copy.titleField}</label>
                    <input required type="text" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} placeholder={copy.titlePlaceholder} className={inputClass} />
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
                    <textarea rows={4} value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} placeholder={copy.descPlaceholder} className={`${inputClass} resize-none`} />
                  </div>
                </div>
              </div>

              {/* Track picker */}
              <div className={card}>
                <label className={labelClass}>{copy.tracksTitle} {selectedTracks.length > 0 && `(${selectedTracks.length})`}</label>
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
                {copy.publish}
              </button>
            </form>
          )}
        </div>
      </section>

      <FooterSection />
    </main>
  );
}
