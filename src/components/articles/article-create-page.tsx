"use client";

import { useState } from "react";
import Link from "next/link";
import { NavbarSection } from "@/components/sections/navbar-section";
import { FooterSection } from "@/components/sections/footer-section";
import { usePreferences } from "@/components/ui/preferences-provider";
import { type SessionUser } from "@/lib/auth-constants";

const CATEGORIES = ["Demo", "Workflow", "Showcase", "Use case", "Release note", "Walkthrough"];

export function ArticleCreatePage({ user }: { user: SessionUser }) {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";

  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    title: "",
    category: CATEGORIES[0],
    excerpt: "",
    body: "",
    published: true,
  });

  const copy = locale === "fr"
    ? {
        back: "Retour",
        label: "Studio demo",
        title: "Créer une demo",
        sub: "Documentez une demonstration produit et publiez-la dans la galerie de demos de la plateforme.",
        titleField: "Titre de la demo",
        titlePlaceholder: "Un titre accrocheur...",
        category: "Catégorie",
        excerpt: "Résumé",
        excerptPlaceholder: "Deux phrases qui expliquent ce que la demo montre...",
        body: "Contenu",
        bodyPlaceholder: "Le walkthrough complet de votre demo...",
        coverImage: "Image de couverture",
        uploadCover: "Choisir une image",
        imageFormats: "JPG, PNG — min 1200×630px",
        published: "Publier la demo immédiatement",
        draft: "Sauvegarder comme brouillon",
        publish: "Publier la demo",
        success: "Demo soumise",
        successSub: "Votre demo est en cours de validation. Elle sera visible dans la galerie de demos sous peu.",
        newArticle: "Créer une autre demo",
        browse: "Voir les demos",
      }
    : {
        back: "Back",
        label: "Demo studio",
        title: "Create demo",
        sub: "Document a product demonstration and publish it in the platform demos gallery.",
        titleField: "Demo title",
        titlePlaceholder: "A compelling title...",
        category: "Category",
        excerpt: "Summary",
        excerptPlaceholder: "Two sentences explaining what the demo shows...",
        body: "Content",
        bodyPlaceholder: "Your full demo walkthrough...",
        coverImage: "Cover image",
        uploadCover: "Choose image",
        imageFormats: "JPG, PNG — min 1200×630px",
        published: "Publish demo immediately",
        draft: "Save as draft",
        publish: "Publish demo",
        success: "Demo submitted",
        successSub: "Your demo is under review. It will appear in the demos gallery shortly.",
        newArticle: "Create another demo",
        browse: "Browse demos",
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

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitted(true);
  }

  return (
    <main className={isDark ? "min-h-screen bg-black text-white" : "min-h-screen bg-stone-100 text-stone-950"}>
      <NavbarSection />

      <section className="px-4 py-10 sm:px-8">
        <div className="mx-auto max-w-3xl space-y-6">

          <Link href="/articles" className={`inline-flex items-center gap-1.5 text-sm transition ${isDark ? "text-zinc-400 hover:text-white" : "text-stone-500 hover:text-stone-950"}`}>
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
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                </svg>
              </div>
            </div>
            <p className={`mt-4 text-xs ${mutedSm}`}>@{user.name} · {user.role}</p>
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
                  onClick={() => { setSubmitted(false); setForm({ title: "", category: CATEGORIES[0], excerpt: "", body: "", published: true }); }}
                  className={isDark ? "rounded-xl bg-white py-3 text-sm font-semibold text-black transition hover:bg-zinc-200" : "rounded-xl bg-stone-950 py-3 text-sm font-semibold text-white transition hover:bg-stone-800"}
                >
                  {copy.newArticle}
                </button>
                <Link href="/articles" className={`rounded-xl border py-3 text-sm font-semibold transition ${isDark ? "border-white/15 text-zinc-300 hover:border-white/30" : "border-stone-300 text-stone-600 hover:border-stone-500"}`}>
                  {copy.browse}
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">

              {/* Cover */}
              <div className={card}>
                <label className={labelClass}>{copy.coverImage}</label>
                <div className={uploadZone}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={`h-8 w-8 ${mutedSm}`}>
                    <rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" />
                    <path d="m21 15-5-5L5 21" />
                  </svg>
                  <p className="text-sm font-semibold">{copy.uploadCover}</p>
                  <p className={`text-xs ${mutedSm}`}>{copy.imageFormats}</p>
                  <input type="file" accept="image/*" className="sr-only" />
                </div>
              </div>

              {/* Metadata */}
              <div className={card}>
                <div className="space-y-5">
                  <div>
                    <label className={labelClass}>{copy.titleField}</label>
                    <input
                      required
                      type="text"
                      value={form.title}
                      onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                      placeholder={copy.titlePlaceholder}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>{copy.category}</label>
                    <select value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} className={inputClass}>
                      {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>{copy.excerpt}</label>
                    <textarea
                      required
                      rows={2}
                      value={form.excerpt}
                      onChange={(e) => setForm((f) => ({ ...f, excerpt: e.target.value }))}
                      placeholder={copy.excerptPlaceholder}
                      className={`${inputClass} resize-none`}
                    />
                  </div>
                </div>
              </div>

              {/* Body */}
              <div className={card}>
                <label className={labelClass}>{copy.body}</label>
                <textarea
                  required
                  rows={16}
                  value={form.body}
                  onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))}
                  placeholder={copy.bodyPlaceholder}
                  className={`${inputClass} resize-none`}
                />
              </div>

              {/* Publish option */}
              <div className={card}>
                <label className="flex cursor-pointer items-center gap-3">
                  <input
                    type="checkbox"
                    checked={form.published}
                    onChange={(e) => setForm((f) => ({ ...f, published: e.target.checked }))}
                    className="h-4 w-4 rounded"
                  />
                  <span className={`text-sm ${muted}`}>{copy.published}</span>
                </label>
                {!form.published && (
                  <p className={`mt-2 text-xs ${mutedSm}`}>{copy.draft}</p>
                )}
              </div>

              <button
                type="submit"
                className={isDark
                  ? "w-full rounded-xl bg-white py-4 text-sm font-semibold text-black transition hover:bg-zinc-200 active:scale-95"
                  : "w-full rounded-xl bg-stone-950 py-4 text-sm font-semibold text-white transition hover:bg-stone-800 active:scale-95"}
              >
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
