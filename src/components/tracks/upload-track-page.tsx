"use client";

import { useRef, useState } from "react";
import { NavbarSection } from "@/components/sections/navbar-section";
import { FooterSection } from "@/components/sections/footer-section";
import { useAuth } from "@/components/auth/auth-provider";
import { usePreferences } from "@/components/ui/preferences-provider";

const genres = ["Rap Gospel", "Worship", "Testimony", "Podcast", "Street", "Acoustic"] as const;
const moods = ["Uplifting", "Prayer", "Bold", "Reflective", "Community", "Late night"] as const;

function UploadIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
      <path d="M12 16V4" />
      <path d="m7 9 5-5 5 5" />
      <path d="M20 16.5v2a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5v-2" />
    </svg>
  );
}

function SparkIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8Z" />
    </svg>
  );
}

export function UploadTrackPage() {
  const { theme, locale } = usePreferences();
  const { user } = useAuth();
  const isDark = theme === "dark";
  const formRef = useRef<HTMLFormElement | null>(null);
  const [selectedGenre, setSelectedGenre] = useState<(typeof genres)[number]>("Rap Gospel");
  const [selectedMood, setSelectedMood] = useState<(typeof moods)[number]>("Uplifting");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [preview, setPreview] = useState<Record<string, string> | null>(null);

  const copy = locale === "fr"
    ? {
        eyebrow: "Publication artiste",
        title: "Upload a track",
        subtitle: "Preparez votre prochain titre avec un formulaire éditorial simple, pense pour être remplace ensuite par les vraies APIs du back-office.",
        draft: "Enregistrement",
        draftText: "Aucune soumission réelle pour l'instant. Cette page prepare le flux produit et les champs backend.",
        audioTitle: "Audio et couverture",
        metadataTitle: "Metadata",
        releaseTitle: "Release settings",
        titleLabel: "Titre du morceau",
        versionLabel: "Version",
        descriptionLabel: "Description",
        lyricsLabel: "Paroles / note editoriale",
        audioLabel: "Fichier audio",
        coverLabel: "Cover artwork",
        genreLabel: "Genre",
        moodLabel: "Mood",
        visibilityLabel: "Visibilite",
        dateLabel: "Date de sortie",
        tagsLabel: "Tags",
        visibilityOptions: ["Public", "Private", "Scheduled"],
        placeholders: {
          title: "Victory Code",
          version: "Live session edit",
          description: "Tell listeners what this track carries, where it was made, and why it matters now.",
          lyrics: "Add key lyrics, credits, testimonies, or context for the editorial team.",
          audio: "Drop WAV / MP3 / FLAC here",
          cover: "Upload square artwork",
          date: "2026-04-18",
          tags: "faith, live drums, testimony, paris",
        },
        tipsTitle: "Avant publication",
        tips: [
          "Verifiez la pochette en format carré.",
          "Ajoutez une description claire pour la home et la recherche.",
          "Gardez des tags courts pour faciliter les futurs filtres API.",
        ],
        reviewTitle: "Review summary",
        reviewText: user ? `Logged in as ${user.name}. This draft will later connect to your real artist identity.` : "Connect an account later to attach ownership and publishing rights.",
        previewTitle: "Track preview",
        saved: "Track draft saved locally.",
        previewReady: "Track preview updated from your current draft.",
        ctaPrimary: "Save track draft",
        ctaSecondary: "Preview release page",
      }
    : {
        eyebrow: "Artist publishing",
        title: "Upload a track",
        subtitle: "Prepare your next release with a clean editorial form, ready to be wired to the real back-office APIs later.",
        draft: "Upload flow",
        draftText: "No real submission yet. This page defines the product flow and the backend fields we need.",
        audioTitle: "Audio & artwork",
        metadataTitle: "Metadata",
        releaseTitle: "Release settings",
        titleLabel: "Track title",
        versionLabel: "Version",
        descriptionLabel: "Description",
        lyricsLabel: "Lyrics / editorial note",
        audioLabel: "Audio file",
        coverLabel: "Cover artwork",
        genreLabel: "Genre",
        moodLabel: "Mood",
        visibilityLabel: "Visibility",
        dateLabel: "Release date",
        tagsLabel: "Tags",
        visibilityOptions: ["Public", "Private", "Scheduled"],
        placeholders: {
          title: "Victory Code",
          version: "Live session edit",
          description: "Tell listeners what this track carries, where it was made, and why it matters now.",
          lyrics: "Add key lyrics, credits, testimonies, or context for the editorial team.",
          audio: "Drop WAV / MP3 / FLAC here",
          cover: "Upload square artwork",
          date: "2026-04-18",
          tags: "faith, live drums, testimony, paris",
        },
        tipsTitle: "Before publishing",
        tips: [
          "Check that the cover is square and high resolution.",
          "Write a clear description for home modules and search results.",
          "Keep tags short so future API filters stay clean.",
        ],
        reviewTitle: "Review summary",
        reviewText: user ? `Logged in as ${user.name}. This draft will later connect to your real artist identity.` : "Connect an account later to attach ownership and publishing rights.",
        previewTitle: "Track preview",
        saved: "Track draft saved locally.",
        previewReady: "Track preview updated from your current draft.",
        ctaPrimary: "Save track draft",
        ctaSecondary: "Preview release page",
      };

  const shell = isDark
    ? "min-h-screen bg-black text-white"
    : "min-h-screen bg-stone-100 text-stone-950";
  const card = isDark
    ? "rounded-[2rem] border border-white/10 bg-zinc-950/85"
    : "rounded-[2rem] border border-stone-200 bg-white";
  const field = isDark
    ? "w-full rounded-2xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white outline-none transition placeholder:text-zinc-500 focus:border-white/30"
    : "w-full rounded-2xl border border-stone-300 bg-white px-4 py-3 text-sm text-stone-950 outline-none transition placeholder:text-stone-400 focus:border-stone-500";
  const dropzone = isDark
    ? "rounded-[1.75rem] border border-dashed border-white/15 bg-black/35 p-6"
    : "rounded-[1.75rem] border border-dashed border-stone-300 bg-stone-50 p-6";

  const readDraft = () => {
    const form = formRef.current;

    if (!form) {
      return null;
    }

    const data = new FormData(form);

    return {
      title: String(data.get("title") ?? ""),
      version: String(data.get("version") ?? ""),
      description: String(data.get("description") ?? ""),
      lyrics: String(data.get("lyrics") ?? ""),
      releaseDate: String(data.get("release_date") ?? ""),
      visibility: String(data.get("visibility") ?? ""),
      tags: String(data.get("tags") ?? ""),
      genre: selectedGenre,
      mood: selectedMood,
    };
  };

  const handleSave = () => {
    const draft = readDraft();

    if (!draft) {
      return;
    }

    window.localStorage.setItem("rg-track-draft", JSON.stringify({ ...draft, savedAt: new Date().toISOString() }));
    setFeedback(copy.saved);
  };

  const handlePreview = () => {
    const draft = readDraft();

    if (!draft) {
      return;
    }

    setPreview(draft);
    setFeedback(copy.previewReady);
  };

  return (
    <main className={shell}>
      <NavbarSection />

      <section className="px-4 py-10 sm:px-8 md:py-16">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-3xl">
            <div className={isDark ? "inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.24em] text-zinc-400" : "inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white px-4 py-2 text-xs uppercase tracking-[0.24em] text-stone-500"}>
              <SparkIcon />
              {copy.eyebrow}
            </div>
            <h1 className="mt-5 text-3xl font-black tracking-tight sm:text-4xl md:text-6xl">{copy.title}</h1>
            <p className={isDark ? "mt-4 max-w-2xl text-base leading-7 text-zinc-400" : "mt-4 max-w-2xl text-base leading-7 text-stone-600"}>
              {copy.subtitle}
            </p>
          </div>

          <form ref={formRef} className="mt-8 grid gap-6 xl:mt-10 xl:grid-cols-[minmax(0,1fr)_22rem]">
            <div className="space-y-6">
              <section className={`${card} p-6 md:p-8`}>
                <div className="grid gap-6 lg:grid-cols-2">
                  <div className={dropzone}>
                    <p className="text-sm font-semibold">{copy.audioTitle}</p>
                    <div className="mt-5 grid gap-4">
                      <div className={dropzone}>
                        <div className="flex items-center gap-3">
                          <div className={isDark ? "flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-white" : "flex h-11 w-11 items-center justify-center rounded-2xl bg-stone-950 text-white"}>
                            <UploadIcon />
                          </div>
                          <div>
                            <p className="text-sm font-semibold">{copy.audioLabel}</p>
                            <p className={isDark ? "text-xs text-zinc-500" : "text-xs text-stone-500"}>{copy.placeholders.audio}</p>
                          </div>
                        </div>
                      </div>
                      <div className={dropzone}>
                        <div className="flex items-center gap-3">
                          <div className={isDark ? "flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-white" : "flex h-11 w-11 items-center justify-center rounded-2xl bg-stone-950 text-white"}>
                            <UploadIcon />
                          </div>
                          <div>
                            <p className="text-sm font-semibold">{copy.coverLabel}</p>
                            <p className={isDark ? "text-xs text-zinc-500" : "text-xs text-stone-500"}>{copy.placeholders.cover}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className={dropzone}>
                    <p className="text-sm font-semibold">{copy.metadataTitle}</p>
                    <div className="mt-5 space-y-4">
                      <div>
                        <label className={isDark ? "mb-2 block text-sm text-zinc-300" : "mb-2 block text-sm text-stone-700"}>{copy.titleLabel}</label>
                        <input name="title" className={field} defaultValue={copy.placeholders.title} />
                      </div>
                      <div>
                        <label className={isDark ? "mb-2 block text-sm text-zinc-300" : "mb-2 block text-sm text-stone-700"}>{copy.versionLabel}</label>
                        <input name="version" className={field} defaultValue={copy.placeholders.version} />
                      </div>
                      <div>
                        <label className={isDark ? "mb-2 block text-sm text-zinc-300" : "mb-2 block text-sm text-stone-700"}>{copy.descriptionLabel}</label>
                        <textarea name="description" className={`${field} min-h-32 resize-none`} defaultValue={copy.placeholders.description} />
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              <section className={`${card} p-6 md:p-8`}>
                <div className="grid gap-6 lg:grid-cols-2">
                  <div>
                    <p className="text-lg font-bold">{copy.releaseTitle}</p>
                    <div className="mt-5 space-y-4">
                      <div>
                        <label className={isDark ? "mb-2 block text-sm text-zinc-300" : "mb-2 block text-sm text-stone-700"}>{copy.genreLabel}</label>
                        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
                          {genres.map((genre) => (
                            <button
                              key={genre}
                              type="button"
                              onClick={() => setSelectedGenre(genre)}
                              className={selectedGenre === genre
                                ? "shrink-0 rounded-full bg-brand-600 px-4 py-2 text-xs font-semibold text-white"
                                : isDark
                                  ? "shrink-0 rounded-full border border-white/10 px-4 py-2 text-xs font-semibold text-zinc-300 transition hover:border-white/25 hover:text-white"
                                  : "shrink-0 rounded-full border border-stone-300 px-4 py-2 text-xs font-semibold text-stone-700 transition hover:border-stone-500 hover:text-stone-950"}
                            >
                              {genre}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <label className={isDark ? "mb-2 block text-sm text-zinc-300" : "mb-2 block text-sm text-stone-700"}>{copy.moodLabel}</label>
                        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
                          {moods.map((mood) => (
                            <button
                              key={mood}
                              type="button"
                              onClick={() => setSelectedMood(mood)}
                              className={selectedMood === mood
                                ? "shrink-0 rounded-full bg-white px-4 py-2 text-xs font-semibold text-black"
                                : isDark
                                  ? "shrink-0 rounded-full border border-white/10 px-4 py-2 text-xs font-semibold text-zinc-300 transition hover:border-white/25 hover:text-white"
                                  : "shrink-0 rounded-full border border-stone-300 px-4 py-2 text-xs font-semibold text-stone-700 transition hover:border-stone-500 hover:text-stone-950"}
                            >
                              {mood}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <label className={isDark ? "mb-2 block text-sm text-zinc-300" : "mb-2 block text-sm text-stone-700"}>{copy.tagsLabel}</label>
                        <input name="tags" className={field} defaultValue={copy.placeholders.tags} />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className={isDark ? "mb-2 block text-sm text-zinc-300" : "mb-2 block text-sm text-stone-700"}>{copy.visibilityLabel}</label>
                      <select name="visibility" className={field} defaultValue={copy.visibilityOptions[0]}>
                        {copy.visibilityOptions.map((option) => (
                          <option key={option}>{option}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className={isDark ? "mb-2 block text-sm text-zinc-300" : "mb-2 block text-sm text-stone-700"}>{copy.dateLabel}</label>
                      <input name="release_date" type="date" className={field} defaultValue={copy.placeholders.date} />
                    </div>
                    <div>
                      <label className={isDark ? "mb-2 block text-sm text-zinc-300" : "mb-2 block text-sm text-stone-700"}>{copy.lyricsLabel}</label>
                      <textarea name="lyrics" className={`${field} min-h-40 resize-none`} defaultValue={copy.placeholders.lyrics} />
                    </div>
                  </div>
                </div>
              </section>
            </div>

            <aside className="order-first space-y-6 xl:order-none">
              <section className={`${card} p-6`}>
                <p className={isDark ? "text-xs uppercase tracking-[0.22em] text-zinc-500" : "text-xs uppercase tracking-[0.22em] text-stone-400"}>{copy.draft}</p>
                <p className={isDark ? "mt-3 text-sm leading-6 text-zinc-400" : "mt-3 text-sm leading-6 text-stone-600"}>{copy.draftText}</p>
                <input type="hidden" name="genre" value={selectedGenre} />
                <input type="hidden" name="mood" value={selectedMood} />
                {feedback ? (
                  <div className={isDark ? "mt-4 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-zinc-300" : "mt-4 rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-700"}>
                    {feedback}
                  </div>
                ) : null}
                <div className="mt-6 space-y-3">
                  <button type="button" onClick={handleSave} className="w-full rounded-2xl bg-brand-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-700">
                    {copy.ctaPrimary}
                  </button>
                  <button type="button" onClick={handlePreview} className={isDark ? "w-full rounded-2xl border border-white/10 px-4 py-3 text-sm font-semibold text-white transition hover:border-white/25 hover:bg-white/5" : "w-full rounded-2xl border border-stone-300 px-4 py-3 text-sm font-semibold text-stone-900 transition hover:border-stone-500 hover:bg-stone-100"}>
                    {copy.ctaSecondary}
                  </button>
                </div>
              </section>

              <section className={`${card} p-6`}>
                <p className="text-lg font-bold">{copy.reviewTitle}</p>
                <p className={isDark ? "mt-3 text-sm leading-6 text-zinc-400" : "mt-3 text-sm leading-6 text-stone-600"}>{copy.reviewText}</p>
              </section>

              {preview ? (
                <section className={`${card} p-6`}>
                  <p className="text-lg font-bold">{copy.previewTitle}</p>
                  <div className="mt-4 space-y-3">
                    <div>
                      <p className={isDark ? "text-xs uppercase tracking-[0.2em] text-zinc-500" : "text-xs uppercase tracking-[0.2em] text-stone-400"}>{preview.genre} · {preview.mood}</p>
                      <p className="mt-2 text-2xl font-black tracking-tight">{preview.title || copy.placeholders.title}</p>
                      <p className={isDark ? "mt-1 text-sm text-zinc-500" : "mt-1 text-sm text-stone-500"}>{preview.version || copy.placeholders.version}</p>
                    </div>
                    <p className={isDark ? "text-sm leading-6 text-zinc-400" : "text-sm leading-6 text-stone-600"}>{preview.description || copy.placeholders.description}</p>
                    <div className={isDark ? "rounded-2xl border border-white/10 bg-black/35 px-4 py-3 text-sm text-zinc-300" : "rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-700"}>
                      {preview.releaseDate} · {preview.visibility}
                    </div>
                  </div>
                </section>
              ) : null}

              <section className={`${card} p-6`}>
                <p className="text-lg font-bold">{copy.tipsTitle}</p>
                <ul className="mt-4 space-y-3">
                  {copy.tips.map((tip) => (
                    <li key={tip} className={isDark ? "text-sm leading-6 text-zinc-400" : "text-sm leading-6 text-stone-600"}>
                      {tip}
                    </li>
                  ))}
                </ul>
              </section>
            </aside>
          </form>
        </div>
      </section>

      <FooterSection />
    </main>
  );
}
