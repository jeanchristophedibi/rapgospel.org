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

export function PlaylistCreatePage({ user }: { user: SessionUser }) {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";

  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", isPrivate: false });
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
        back: "Playlists",
        label: "Nouvelle playlist",
        title: "Créer une playlist",
        sub: "Organisez vos morceaux favoris en une playlist personnalisée.",
        titleField: "Nom de la playlist",
        titlePlaceholder: "Ma playlist...",
        description: "Description",
        descPlaceholder: "De quoi parle cette playlist ?",
        private: "Playlist privée",
        tracksTitle: "Ajouter des morceaux",
        save: "Créer la playlist",
        success: "Playlist créée",
        successSub: "Votre playlist est prête. Vous pouvez maintenant y ajouter plus de morceaux.",
        newPlaylist: "Créer une autre playlist",
        browse: "Voir les playlists",
        coverImage: "Image de couverture",
        uploadCover: "Choisir une image",
        imageFormats: "JPG, PNG — min 800×800px",
        added: "Ajouté",
        add: "Ajouter",
      }
    : {
        back: "Playlists",
        label: "New playlist",
        title: "Create a playlist",
        sub: "Organise your favourite tracks into a personalised playlist.",
        titleField: "Playlist name",
        titlePlaceholder: "My playlist...",
        description: "Description",
        descPlaceholder: "What is this playlist about?",
        private: "Private playlist",
        tracksTitle: "Add tracks",
        save: "Create playlist",
        success: "Playlist created",
        successSub: "Your playlist is ready. You can now add more tracks to it.",
        newPlaylist: "Create another playlist",
        browse: "Browse playlists",
        coverImage: "Cover image",
        uploadCover: "Choose image",
        imageFormats: "JPG, PNG — min 800×800px",
        added: "Added",
        add: "Add",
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
    setSelectedTracks((prev) => prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]);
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

          <Link href="/playlists" className={`inline-flex items-center gap-1.5 text-sm transition ${isDark ? "text-zinc-400 hover:text-white" : "text-stone-500 hover:text-stone-950"}`}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-3.5 w-3.5"><path d="m15 18-6-6 6-6" /></svg>
            {copy.back}
          </Link>

          {/* Header */}
          <div className={card}>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className={`text-xs uppercase tracking-[0.2em] ${mutedSm}`}>{copy.label}</p>
                <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">{copy.title}</h1>
                <p className={`mt-2 text-sm ${muted}`}>{copy.sub}</p>
              </div>
              <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border ${isDark ? "border-white/15 bg-white/8 text-zinc-300" : "border-stone-300 bg-stone-100 text-stone-600"}`}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-6 w-6">
                  <line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" />
                  <line x1="3" y1="6" x2="3.01" y2="6" /><line x1="3" y1="12" x2="3.01" y2="12" /><line x1="3" y1="18" x2="3.01" y2="18" />
                </svg>
              </div>
            </div>
            <p className={`mt-4 text-xs ${mutedSm}`}>@{user.name}</p>
          </div>

          {submitted ? (
            <div className={`${card} text-center`}>
              <div className={`mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full border ${isDark ? "border-white/10 bg-white/5 text-zinc-300" : "border-stone-200 bg-stone-50 text-stone-600"}`}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" className="h-7 w-7"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
              </div>
              <h2 className="text-2xl font-black tracking-tight">{copy.success}</h2>
              <p className={`mt-3 text-sm ${muted}`}>{copy.successSub}</p>
              <div className="mt-8 flex flex-col gap-3">
                <button type="button" onClick={() => { setSubmitted(false); setForm({ title: "", description: "", isPrivate: false }); setSelectedTracks([]); }} className={isDark ? "rounded-xl bg-white py-3 text-sm font-semibold text-black transition hover:bg-zinc-200" : "rounded-xl bg-stone-950 py-3 text-sm font-semibold text-white transition hover:bg-stone-800"}>
                  {copy.newPlaylist}
                </button>
                <Link href="/playlists" className={`rounded-xl border py-3 text-sm font-semibold transition ${isDark ? "border-white/15 text-zinc-300 hover:border-white/30" : "border-stone-300 text-stone-600 hover:border-stone-500"}`}>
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
                  <div>
                    <label className={labelClass}>{copy.description}</label>
                    <textarea rows={3} value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} placeholder={copy.descPlaceholder} className={`${inputClass} resize-none`} />
                  </div>
                  <label className="flex cursor-pointer items-center gap-3">
                    <input type="checkbox" checked={form.isPrivate} onChange={(e) => setForm((f) => ({ ...f, isPrivate: e.target.checked }))} className="h-4 w-4 rounded" />
                    <span className={`text-sm ${muted}`}>{copy.private}</span>
                  </label>
                </div>
              </div>

              {/* Track picker */}
              <div className={card}>
                <label className={labelClass}>{copy.tracksTitle}</label>
                <div className="mt-3 space-y-2">
                  {availableTracks.map((track) => {
                    const selected = selectedTracks.includes(track.id);
                    return (
                      <div key={track.id} className={`flex items-center gap-3 rounded-2xl p-3 transition ${isDark ? "border border-white/8 hover:border-white/20" : "border border-stone-200 hover:border-stone-300"}`}>
                        <div className={`h-10 w-10 shrink-0 rounded-xl overflow-hidden`}>
                          <img src={track.cover_url.small} alt={track.title} className="h-full w-full object-cover" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold">{track.title}</p>
                          <p className={`truncate text-xs ${mutedSm}`}>@{track.user.username}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleTrack(track.id)}
                          className={`shrink-0 rounded-lg border px-3 py-2 text-xs font-semibold transition ${selected
                            ? (isDark ? "border-white/30 bg-white/15 text-white" : "border-stone-500 bg-stone-950 text-white")
                            : (isDark ? "border-white/10 text-zinc-400 hover:border-white/25 hover:text-white" : "border-stone-200 text-stone-500 hover:border-stone-400 hover:text-stone-950")}`}
                        >
                          {selected ? copy.added : copy.add}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              <button type="submit" className={isDark ? "w-full rounded-xl bg-white py-4 text-sm font-semibold text-black transition hover:bg-zinc-200 active:scale-95" : "w-full rounded-xl bg-stone-950 py-4 text-sm font-semibold text-white transition hover:bg-stone-800 active:scale-95"}>
                {copy.save}
              </button>
            </form>
          )}
        </div>
      </section>

      <FooterSection />
    </main>
  );
}
