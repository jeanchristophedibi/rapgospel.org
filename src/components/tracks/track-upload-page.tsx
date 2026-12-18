"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { NavbarSection } from "@/components/sections/navbar-section";
import { FooterSection } from "@/components/sections/footer-section";
import { usePreferences } from "@/components/ui/preferences-provider";
import { type SessionUser } from "@/lib/auth-constants";
import { createTrack, normalizeTrackGenre, TRACK_GENRES, type TrackGenre } from "@/lib/api/tracks";

function UploadIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-6 w-6">
      <path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7" />
      <path d="M12 3v12" /><path d="m7 8 5-5 5 5" />
    </svg>
  );
}

export function TrackUploadPage({ user }: { user: SessionUser }) {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";

  const [submitted, setSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [audioFileName, setAudioFileName] = useState<string | null>(null);
  const [coverFileName, setCoverFileName] = useState<string | null>(null);
  const [audioPreviewUrl, setAudioPreviewUrl] = useState<string | null>(null);
  const [coverPreviewUrl, setCoverPreviewUrl] = useState<string | null>(null);
  const audioPrevRef = useRef<string | null>(null);
  const coverPrevRef = useRef<string | null>(null);
  const audioFileRef = useRef<File | null>(null);
  const coverFileRef = useRef<File | null>(null);

  useEffect(() => {
    return () => {
      if (audioPrevRef.current) URL.revokeObjectURL(audioPrevRef.current);
      if (coverPrevRef.current) URL.revokeObjectURL(coverPrevRef.current);
    };
  }, []);

  const [form, setForm] = useState({
    title: "",
    genre: TRACK_GENRES[0] as TrackGenre,
    description: "",
    isPrivate: false,
  });

  const copy = locale === "fr"
    ? {
        back: "Retour",
        label: "Artiste",
        title: "Publier un titre",
        sub: "Téléversez votre morceau et remplissez les informations de publication.",
        trackTitle: "Titre du morceau",
        genre: "Genre",
        description: "Description",
        descriptionHelp: "Pourquoi ce sound ? C'est quoi le message à passer ? C'est quoi le témoignage cache derrière ce sound ?",
        audioFile: "Fichier audio",
        coverImage: "Image de couverture",
        private: "Rendre ce titre privé",
        publish: "Publier le titre",
        success: "Titre soumis avec succès",
        successSub: "Votre morceau est en cours de traitement. Il sera visible sur votre profil sous peu.",
        uploadAudio: "Choisir un fichier audio",
        uploadCover: "Choisir une image",
        formats: "MP3, WAV, FLAC — max 50 Mo",
        imageFormats: "JPG, PNG — min 800×800px",
        newUpload: "Publier un autre titre",
      }
    : {
        back: "Back",
        label: "Artist",
        title: "Upload a track",
        sub: "Upload your audio file and fill in the publishing details.",
        trackTitle: "Track title",
        genre: "Genre",
        description: "Description",
        descriptionHelp: "Why this track? What message are you sharing? What testimony is hidden behind it?",
        audioFile: "Audio file",
        coverImage: "Cover image",
        private: "Make this track private",
        publish: "Publish track",
        success: "Track submitted",
        successSub: "Your track is being processed. It will appear on your profile shortly.",
        uploadAudio: "Choose audio file",
        uploadCover: "Choose image",
        formats: "MP3, WAV, FLAC — max 50 MB",
        imageFormats: "JPG, PNG — min 800×800px",
        newUpload: "Upload another track",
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

  const uploadZone = isDark
    ? "flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-white/20 bg-white/3 px-6 py-10 text-center transition hover:border-white/35 hover:bg-white/5 cursor-pointer"
    : "flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-stone-300 bg-stone-50 px-6 py-10 text-center transition hover:border-stone-400 hover:bg-stone-100 cursor-pointer";

  const muted = isDark ? "text-zinc-400" : "text-stone-500";
  const mutedSm = isDark ? "text-zinc-500" : "text-stone-400";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!audioFileRef.current) return;
    setIsLoading(true);
    setSubmitError(null);
    const result = await createTrack({
      title: form.title,
      genre: form.genre,
      description: form.description,
      isPrivate: form.isPrivate,
      audioFile: audioFileRef.current,
      coverImage: coverFileRef.current,
    });
    setIsLoading(false);
    if (result.ok) {
      setSubmitted(true);
    } else {
      setSubmitError(result.error);
    }
  }

  return (
    <main className={isDark ? "min-h-screen bg-black text-white" : "min-h-screen bg-stone-100 text-stone-950"}>
      <NavbarSection />

      <section className="px-4 py-12 sm:px-8">
        <div className="mx-auto max-w-3xl space-y-6">

          <Link href="/tracks" className={`inline-flex items-center gap-1.5 text-sm transition ${isDark ? "text-zinc-400 hover:text-white" : "text-stone-500 hover:text-stone-950"}`}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-3.5 w-3.5"><path d="m15 18-6-6 6-6" /></svg>
            {copy.back}
          </Link>

          <div className={card}>
            <div className="flex items-center justify-between">
              <div>
                <p className={`text-xs uppercase tracking-[0.2em] ${mutedSm}`}>{copy.label}</p>
                <h1 className="mt-2 text-4xl font-black tracking-tight">{copy.title}</h1>
                <p className={`mt-2 text-sm ${muted}`}>{copy.sub}</p>
              </div>
              <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border ${isDark ? "border-white/15 bg-white/8 text-zinc-300" : "border-stone-300 bg-stone-100 text-stone-600"}`}>
                <UploadIcon />
              </div>
            </div>
            <p className={`mt-3 text-xs ${mutedSm}`}>@{user.name} · {user.role}</p>
          </div>

          {submitted ? (
            <div className={`${card} text-center`}>
              <div className={`mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full border ${isDark ? "border-white/10 bg-white/5 text-zinc-300" : "border-stone-200 bg-stone-50 text-stone-600"}`}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" className="h-7 w-7">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h2 className="text-2xl font-black tracking-tight">{copy.success}</h2>
              <p className={`mt-3 text-sm ${muted}`}>{copy.successSub}</p>
              <div className="mt-8 flex flex-col gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setSubmitError(null);
                    setAudioFileName(null);
                    setCoverFileName(null);
                    setAudioPreviewUrl(null);
                    setCoverPreviewUrl(null);
                    audioFileRef.current = null;
                    coverFileRef.current = null;
                    setForm({ title: "", genre: TRACK_GENRES[0], description: "", isPrivate: false });
                  }}
                  className={isDark ? "rounded-xl bg-white py-3 text-sm font-semibold text-black transition hover:bg-zinc-200" : "rounded-xl bg-stone-950 py-3 text-sm font-semibold text-white transition hover:bg-stone-800"}
                >
                  {copy.newUpload}
                </button>
                <Link href="/tracks" className={`rounded-xl border py-3 text-sm font-semibold transition ${isDark ? "border-white/15 text-zinc-300 hover:border-white/30" : "border-stone-300 text-stone-600 hover:border-stone-500"}`}>
                  {locale === "fr" ? "Voir les titres" : "Browse tracks"}
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">

              {/* Audio upload */}
              <div className={card}>
                <p className={labelClass}>{copy.audioFile}</p>
                <label className={audioFileName ? `${uploadZone} !py-4` : uploadZone}>
                  {!audioFileName ? (
                    <>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={`h-8 w-8 ${mutedSm}`}>
                        <path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" />
                      </svg>
                      <p className="text-sm font-semibold">{copy.uploadAudio}</p>
                      <p className={`text-xs ${mutedSm}`}>{copy.formats}</p>
                    </>
                  ) : (
                    <div className="w-full space-y-3" onClick={(e) => e.preventDefault()}>
                      <div className="flex items-center gap-3">
                        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${isDark ? "bg-brand-600/20 text-brand-200" : "bg-brand-600/10 text-brand-700"}`}>
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-5 w-5">
                            <path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" />
                          </svg>
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold">{audioFileName}</p>
                          <p className={`text-xs ${mutedSm}`}>{locale === "fr" ? "Cliquer pour changer" : "Click to change"}</p>
                        </div>
                      </div>
                      {audioPreviewUrl && (
                        <audio
                          src={audioPreviewUrl}
                          controls
                          className="w-full"
                          style={{ height: 36, borderRadius: "0.75rem" }}
                        />
                      )}
                    </div>
                  )}
                  <input
                    type="file"
                    accept="audio/*"
                    name="audio_file"
                    className="sr-only"
                    onChange={(e) => {
                      const file = e.target.files?.[0] ?? null;
                      audioFileRef.current = file;
                      setAudioFileName(file?.name ?? null);
                      if (audioPrevRef.current) URL.revokeObjectURL(audioPrevRef.current);
                      const url = file ? URL.createObjectURL(file) : null;
                      audioPrevRef.current = url;
                      setAudioPreviewUrl(url);
                    }}
                  />
                </label>
              </div>

              {/* Cover */}
              <div className={card}>
                <p className={labelClass}>{copy.coverImage}</p>
                <label className={coverPreviewUrl ? `${uploadZone} !p-0 overflow-hidden` : uploadZone}>
                  {!coverPreviewUrl ? (
                    <>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={`h-8 w-8 ${mutedSm}`}>
                        <rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" />
                        <path d="m21 15-5-5L5 21" />
                      </svg>
                      <p className="text-sm font-semibold">{copy.uploadCover}</p>
                      <p className={`text-xs ${mutedSm}`}>{copy.imageFormats}</p>
                    </>
                  ) : (
                    <div className="relative w-full">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={coverPreviewUrl}
                        alt="Cover preview"
                        className="w-full object-cover"
                        style={{ maxHeight: 260, borderRadius: "1.5rem" }}
                      />
                      <div className={`absolute inset-x-0 bottom-0 flex items-center justify-between px-4 py-3 ${isDark ? "bg-black/60" : "bg-white/80"} backdrop-blur-sm`} style={{ borderRadius: "0 0 1.5rem 1.5rem" }}>
                        <p className="truncate text-xs font-medium">{coverFileName}</p>
                        <p className={`shrink-0 text-xs ${mutedSm}`}>{locale === "fr" ? "Cliquer pour changer" : "Click to change"}</p>
                      </div>
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    name="cover_image"
                    className="sr-only"
                    onChange={(e) => {
                      const file = e.target.files?.[0] ?? null;
                      coverFileRef.current = file;
                      setCoverFileName(file?.name ?? null);
                      if (coverPrevRef.current) URL.revokeObjectURL(coverPrevRef.current);
                      const url = file ? URL.createObjectURL(file) : null;
                      coverPrevRef.current = url;
                      setCoverPreviewUrl(url);
                    }}
                  />
                </label>
              </div>

              {/* Metadata */}
              <div className={card}>
                <div className="space-y-5">
                  <div>
                    <label className={labelClass}>{copy.trackTitle}</label>
                    <input
                      required
                      type="text"
                      value={form.title}
                      onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                      placeholder={locale === "fr" ? "Nom du morceau" : "Track name"}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>{copy.genre}</label>
                    <select
                      value={form.genre}
                      onChange={(e) => setForm((f) => ({ ...f, genre: normalizeTrackGenre(e.target.value) }))}
                      className={inputClass}
                    >
                      {TRACK_GENRES.map((g) => <option key={g}>{g}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>{copy.description}</label>
                    <p className={`mb-2 text-xs leading-6 ${mutedSm}`}>{copy.descriptionHelp}</p>
                    <textarea
                      required
                      rows={5}
                      value={form.description}
                      onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                      placeholder={locale === "fr" ? "Pourquoi ce sound, quel message portes-tu, et quel témoignage racontes-tu ?" : "Why this track, what message does it carry, and what testimony does it tell?"}
                      className={`${inputClass} resize-none`}
                    />
                  </div>

                  <label className="flex cursor-pointer items-center gap-3">
                    <input
                      type="checkbox"
                      checked={form.isPrivate}
                      onChange={(e) => setForm((f) => ({ ...f, isPrivate: e.target.checked }))}
                      className="h-4 w-4 rounded"
                    />
                    <span className={`text-sm ${muted}`}>{copy.private}</span>
                  </label>
                </div>
              </div>

              {submitError && (
                <p className={`rounded-xl px-4 py-3 text-sm font-medium ${isDark ? "bg-red-950/60 text-red-300" : "bg-red-50 text-red-600"}`}>
                  {submitError}
                </p>
              )}

              <button
                type="submit"
                disabled={isLoading || !audioFileName}
                className={isDark
                  ? "w-full rounded-xl bg-white py-4 text-sm font-semibold text-black transition hover:bg-zinc-200 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                  : "w-full rounded-xl bg-stone-950 py-4 text-sm font-semibold text-white transition hover:bg-stone-800 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"}
              >
                {isLoading ? (locale === "fr" ? "Publication en cours…" : "Publishing…") : copy.publish}
              </button>
            </form>
          )}
        </div>
      </section>

      <FooterSection />
    </main>
  );
}
