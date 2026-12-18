"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FooterSection } from "@/components/sections/footer-section";
import { NavbarSection } from "@/components/sections/navbar-section";
import { usePreferences } from "@/components/ui/preferences-provider";
import { type SessionUser } from "@/lib/auth-constants";
import {
  fetchTrackDetail,
  normalizeTrackGenre,
  TRACK_GENRES,
  type TrackGenre,
  updateTrack,
} from "@/lib/api/tracks";

export function TrackEditPage({ slug, user }: { slug: string; user: SessionUser }) {
  const router = useRouter();
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";
  const coverPrevRef = useRef<string | null>(null);
  const coverFileRef = useRef<File | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);
  const [coverFileName, setCoverFileName] = useState<string | null>(null);
  const [coverPreviewUrl, setCoverPreviewUrl] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: "",
    genre: TRACK_GENRES[0] as TrackGenre,
    description: "",
    isPrivate: false,
  });

  useEffect(() => {
    return () => {
      if (coverPrevRef.current) {
        URL.revokeObjectURL(coverPrevRef.current);
      }
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    setIsLoading(true);
    setSubmitError(null);

    fetchTrackDetail(slug)
      .then((result) => {
        if (cancelled || !result.ok) {
          if (!cancelled && !result.ok) {
            setSubmitError(result.error);
          }
          return;
        }

        setForm({
          title: result.track.title,
          genre: normalizeTrackGenre(result.track.genre),
          description: result.track.description,
          isPrivate: result.track.playback_mode === "stream" && result.track.redirect_url === "" ? false : false,
        });
        setCoverPreviewUrl(result.track.cover_url.large || result.track.cover_url.medium || null);
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [slug]);

  const copy = locale === "fr"
    ? {
        back: "Retour",
        label: "Modifier le titre",
        title: "Modifier le titre",
        sub: "Mettez à jour les informations publiques du morceau.",
        trackTitle: "Titre du morceau",
        genre: "Genre",
        description: "Description",
        descriptionHelp: "Pourquoi ce sound ? C'est quoi le message à passer ? C'est quoi le témoignage cache derrière ce sound ?",
        private: "Rendre ce titre privé",
        save: "Enregistrer les modifications",
        saving: "Enregistrement...",
        saved: "Modifications enregistrées.",
        coverImage: "Image de couverture",
        changeCover: "Changer l'image",
        loading: "Chargement du morceau...",
      }
    : {
        back: "Back",
        label: "Edit track",
        title: "Edit track",
        sub: "Update the public details of this track.",
        trackTitle: "Track title",
        genre: "Genre",
        description: "Description",
        descriptionHelp: "Why this track? What message are you sharing? What testimony is hidden behind it?",
        private: "Make this track private",
        save: "Save changes",
        saving: "Saving...",
        saved: "Changes saved.",
        coverImage: "Cover image",
        changeCover: "Change image",
        loading: "Loading track...",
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

  async function handleSave(event: React.FormEvent) {
    event.preventDefault();
    setIsSaving(true);
    setSubmitError(null);
    setSavedMessage(null);

    const result = await updateTrack({
      slug,
      title: form.title,
      genre: form.genre,
      description: form.description,
      isPrivate: form.isPrivate,
      coverImage: coverFileRef.current,
    });

    setIsSaving(false);

    if (!result.ok) {
      setSubmitError(result.error);
      return;
    }

    setSavedMessage(copy.saved);
    router.refresh();
  }

  return (
    <main className={isDark ? "min-h-screen bg-black pb-24 text-white" : "min-h-screen bg-stone-100 pb-24 text-stone-950"}>
      <NavbarSection />

      <section className="px-4 py-10 sm:px-8">
        <div className="mx-auto max-w-3xl space-y-6">
          <Link href={`/tracks/${slug}`} className={`inline-flex items-center gap-1.5 text-sm transition ${isDark ? "text-zinc-400 hover:text-white" : "text-stone-500 hover:text-stone-950"}`}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-3.5 w-3.5"><path d="m15 18-6-6 6-6" /></svg>
            {copy.back}
          </Link>

          <div className={card}>
            <p className={`text-xs uppercase tracking-[0.2em] ${mutedSm}`}>{copy.label}</p>
            <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">{copy.title}</h1>
            <p className={`mt-2 text-sm ${muted}`}>{copy.sub}</p>
            <p className={`mt-4 text-xs ${mutedSm}`}>@{user.username} · {user.role}</p>
          </div>

          {isLoading ? (
            <div className={card}>
              <p className={`text-sm ${muted}`}>{copy.loading}</p>
            </div>
          ) : (
            <form onSubmit={handleSave} className="space-y-5">
              <div className={card}>
                <label className={labelClass}>{copy.coverImage}</label>
                <label className={`flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border border-dashed px-6 py-8 text-center transition ${isDark ? "border-white/20 bg-white/3 hover:border-white/35 hover:bg-white/5" : "border-stone-300 bg-stone-50 hover:border-stone-400 hover:bg-stone-100"}`}>
                  {coverPreviewUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={coverPreviewUrl} alt="Cover preview" className="max-h-64 w-full rounded-2xl object-cover" />
                  ) : (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={`h-7 w-7 ${mutedSm}`}>
                      <rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="m21 15-5-5L5 21" />
                    </svg>
                  )}
                  <p className="text-sm font-semibold">{copy.changeCover}</p>
                  {coverFileName ? <p className={`text-xs ${mutedSm}`}>{coverFileName}</p> : null}
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) => {
                      const file = e.target.files?.[0] ?? null;
                      coverFileRef.current = file;
                      setCoverFileName(file?.name ?? null);
                      if (coverPrevRef.current) {
                        URL.revokeObjectURL(coverPrevRef.current);
                      }
                      const preview = file ? URL.createObjectURL(file) : coverPreviewUrl;
                      coverPrevRef.current = file ? preview : null;
                      setCoverPreviewUrl(preview);
                    }}
                  />
                </label>
              </div>

              <div className={card}>
                <div className="space-y-5">
                  <div>
                    <label className={labelClass}>{copy.trackTitle}</label>
                    <input
                      required
                      type="text"
                      value={form.title}
                      onChange={(e) => setForm((current) => ({ ...current, title: e.target.value }))}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>{copy.genre}</label>
                    <select value={form.genre} onChange={(e) => setForm((current) => ({ ...current, genre: normalizeTrackGenre(e.target.value) }))} className={inputClass}>
                      {TRACK_GENRES.map((genre) => <option key={genre}>{genre}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>{copy.description}</label>
                    <p className={`mb-2 text-xs leading-6 ${mutedSm}`}>{copy.descriptionHelp}</p>
                    <textarea
                      required
                      rows={5}
                      value={form.description}
                      onChange={(e) => setForm((current) => ({ ...current, description: e.target.value }))}
                      className={`${inputClass} resize-none`}
                    />
                  </div>

                  <label className="flex cursor-pointer items-center gap-3">
                    <input type="checkbox" checked={form.isPrivate} onChange={(e) => setForm((current) => ({ ...current, isPrivate: e.target.checked }))} className="h-4 w-4 rounded" />
                    <span className={`text-sm ${muted}`}>{copy.private}</span>
                  </label>
                </div>
              </div>

              {submitError ? (
                <p className={`rounded-xl px-4 py-3 text-sm font-medium ${isDark ? "bg-red-950/60 text-red-300" : "bg-red-50 text-red-600"}`}>
                  {submitError}
                </p>
              ) : null}

              {savedMessage ? (
                <p className={`rounded-xl px-4 py-3 text-sm font-medium ${isDark ? "bg-emerald-950/60 text-emerald-300" : "bg-emerald-50 text-emerald-700"}`}>
                  {savedMessage}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={isSaving}
                className={isDark
                  ? "w-full rounded-xl bg-white py-4 text-sm font-semibold text-black transition hover:bg-zinc-200 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
                  : "w-full rounded-xl bg-stone-950 py-4 text-sm font-semibold text-white transition hover:bg-stone-800 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"}
              >
                {isSaving ? copy.saving : copy.save}
              </button>
            </form>
          )}
        </div>
      </section>

      <FooterSection />
    </main>
  );
}
