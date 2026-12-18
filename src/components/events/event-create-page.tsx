"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { FooterSection } from "@/components/sections/footer-section";
import { NavbarSection } from "@/components/sections/navbar-section";
import { usePreferences } from "@/components/ui/preferences-provider";
import { type SessionUser } from "@/lib/auth-constants";
import { createEvent } from "@/lib/api/events";

export function EventCreatePage({ user }: { user: SessionUser }) {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";
  const coverPrevRef = useRef<string | null>(null);
  const coverFileRef = useRef<File | null>(null);

  const [submittedSlug, setSubmittedSlug] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [coverPreviewUrl, setCoverPreviewUrl] = useState<string | null>(null);
  const [coverFileName, setCoverFileName] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: "",
    date: "",
    time: "",
    online: false,
    streamUrl: "",
    venue: "",
    city: "",
    description: "",
    ticketMode: "free" as "free" | "paid",
    ticketPrice: "0",
    ticketCurrency: "XOF",
    visibility: "public" as "public" | "private" | "unlisted",
  });

  useEffect(() => {
    return () => {
      if (coverPrevRef.current) {
        URL.revokeObjectURL(coverPrevRef.current);
      }
    };
  }, []);

  const copy = locale === "fr"
    ? {
        back: "Retour",
        label: "Organisateur",
        title: "Créer un événement",
        sub: "Formulaire aligné sur l'API events: lecture publique, interactions et gestion propriétaire.",
        eventTitle: "Titre de l'événement",
        date: "Date",
        time: "Heure",
        online: "Événement en ligne",
        streamUrl: "URL du stream",
        venue: "Lieu / Salle",
        city: "Ville",
        description: "Description",
        ticketMode: "Mode ticket",
        ticketPrice: "Prix du billet",
        ticketCurrency: "Devise",
        visibility: "Visibilité",
        coverImage: "Image de couverture",
        uploadCover: "Choisir une image",
        imageFormats: "JPG, PNG — min 1200×675px",
        publish: "Créer l'événement",
        success: "Événement créé",
        successSub: "L'événement a été enregistré via l'API et peut maintenant être enrichi côté settings, tickets, streaming et schedule.",
        newEvent: "Créer un autre événement",
        browse: "Voir l'événement",
        loading: "Création en cours...",
        modes: { free: "Gratuit", paid: "Payant" },
        visibilities: { public: "Public", unlisted: "Non répertorié", private: "Privé" },
      }
    : {
        back: "Back",
        label: "Organizer",
        title: "Create an event",
        sub: "Form aligned with the events API: public reading, user interactions, and owner management.",
        eventTitle: "Event title",
        date: "Date",
        time: "Time",
        online: "Online event",
        streamUrl: "Stream URL",
        venue: "Venue / Hall",
        city: "City",
        description: "Description",
        ticketMode: "Ticket mode",
        ticketPrice: "Ticket price",
        ticketCurrency: "Currency",
        visibility: "Visibility",
        coverImage: "Cover image",
        uploadCover: "Choose image",
        imageFormats: "JPG, PNG — min 1200×675px",
        publish: "Create event",
        success: "Event created",
        successSub: "The event was created through the API and can now be completed with settings, tickets, streaming, and schedule.",
        newEvent: "Create another event",
        browse: "Open event",
        loading: "Creating...",
        modes: { free: "Free", paid: "Paid" },
        visibilities: { public: "Public", unlisted: "Unlisted", private: "Private" },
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
    ? "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-white/20 bg-white/3 px-6 py-10 text-center transition hover:border-white/35 hover:bg-white/5"
    : "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-stone-300 bg-stone-50 px-6 py-10 text-center transition hover:border-stone-400 hover:bg-stone-100";

  const muted = isDark ? "text-zinc-400" : "text-stone-500";
  const mutedSm = isDark ? "text-zinc-500" : "text-stone-400";

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setIsLoading(true);
    setSubmitError(null);

    const result = await createEvent({
      title: form.title,
      description: form.description,
      eventDate: form.date,
      eventTime: form.time,
      isOnline: form.online,
      streamUrl: form.streamUrl,
      venue: form.venue,
      city: form.city,
      ticketMode: form.ticketMode,
      ticketPrice: form.ticketPrice,
      ticketCurrency: form.ticketCurrency,
      visibility: form.visibility,
      coverImage: coverFileRef.current,
    });

    setIsLoading(false);

    if (!result.ok) {
      setSubmitError(result.error);
      return;
    }

    setSubmittedSlug(result.slug || form.title);
  }

  return (
    <main className={isDark ? "min-h-screen bg-black text-white" : "min-h-screen bg-stone-100 text-stone-950"}>
      <NavbarSection />

      <section className="px-4 py-12 sm:px-8">
        <div className="mx-auto max-w-3xl space-y-6">
          <Link href="/events" className={`inline-flex items-center gap-1.5 text-sm transition ${isDark ? "text-zinc-400 hover:text-white" : "text-stone-500 hover:text-stone-950"}`}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-3.5 w-3.5"><path d="m15 18-6-6 6-6" /></svg>
            {copy.back}
          </Link>

          <div className={card}>
            <p className={`text-xs uppercase tracking-[0.2em] ${mutedSm}`}>{copy.label}</p>
            <h1 className="mt-2 text-4xl font-black tracking-tight">{copy.title}</h1>
            <p className={`mt-2 text-sm ${muted}`}>{copy.sub}</p>
            <p className={`mt-3 text-xs ${mutedSm}`}>@{user.username} · {user.role.replace("_", " ")}</p>
          </div>

          {submittedSlug ? (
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
                    setSubmittedSlug(null);
                    setForm({ title: "", date: "", time: "", online: false, streamUrl: "", venue: "", city: "", description: "", ticketMode: "free", ticketPrice: "0", ticketCurrency: "XOF", visibility: "public" });
                    setCoverPreviewUrl(null);
                    setCoverFileName(null);
                    coverFileRef.current = null;
                  }}
                  className={isDark ? "rounded-xl bg-white py-3 text-sm font-semibold text-black transition hover:bg-zinc-200" : "rounded-xl bg-stone-950 py-3 text-sm font-semibold text-white transition hover:bg-stone-800"}
                >
                  {copy.newEvent}
                </button>
                <Link href={`/events/${submittedSlug}`} className={`rounded-xl border py-3 text-sm font-semibold transition ${isDark ? "border-white/15 text-zinc-300 hover:border-white/30" : "border-stone-300 text-stone-600 hover:border-stone-500"}`}>
                  {copy.browse}
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className={card}>
                <label className={labelClass}>{copy.coverImage}</label>
                <label className={coverPreviewUrl ? `${uploadZone} !p-0 overflow-hidden` : uploadZone}>
                  {coverPreviewUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={coverPreviewUrl} alt="Event cover preview" className="max-h-72 w-full rounded-[1.25rem] object-cover" />
                  ) : (
                    <>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={`h-8 w-8 ${mutedSm}`}>
                        <rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="m21 15-5-5L5 21" />
                      </svg>
                      <p className="text-sm font-semibold">{copy.uploadCover}</p>
                      <p className={`text-xs ${mutedSm}`}>{copy.imageFormats}</p>
                    </>
                  )}
                  {coverFileName ? <p className={`px-4 pb-4 text-xs ${mutedSm}`}>{coverFileName}</p> : null}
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
                      const preview = file ? URL.createObjectURL(file) : null;
                      coverPrevRef.current = preview;
                      setCoverPreviewUrl(preview);
                    }}
                  />
                </label>
              </div>

              <div className={card}>
                <div className="space-y-5">
                  <div>
                    <label className={labelClass}>{copy.eventTitle}</label>
                    <input required type="text" value={form.title} onChange={(e) => setForm((current) => ({ ...current, title: e.target.value }))} className={inputClass} />
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label className={labelClass}>{copy.date}</label>
                      <input required type="date" value={form.date} onChange={(e) => setForm((current) => ({ ...current, date: e.target.value }))} className={inputClass} />
                    </div>
                    <div>
                      <label className={labelClass}>{copy.time}</label>
                      <input required type="time" value={form.time} onChange={(e) => setForm((current) => ({ ...current, time: e.target.value }))} className={inputClass} />
                    </div>
                  </div>

                  <label className="flex cursor-pointer items-center gap-3">
                    <input type="checkbox" checked={form.online} onChange={(e) => setForm((current) => ({ ...current, online: e.target.checked }))} className="h-4 w-4 rounded" />
                    <span className={`text-sm ${muted}`}>{copy.online}</span>
                  </label>

                  {form.online ? (
                    <div>
                      <label className={labelClass}>{copy.streamUrl}</label>
                      <input type="url" value={form.streamUrl} onChange={(e) => setForm((current) => ({ ...current, streamUrl: e.target.value }))} className={inputClass} placeholder="https://..." />
                    </div>
                  ) : (
                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <label className={labelClass}>{copy.venue}</label>
                        <input type="text" value={form.venue} onChange={(e) => setForm((current) => ({ ...current, venue: e.target.value }))} className={inputClass} />
                      </div>
                      <div>
                        <label className={labelClass}>{copy.city}</label>
                        <input type="text" value={form.city} onChange={(e) => setForm((current) => ({ ...current, city: e.target.value }))} className={inputClass} />
                      </div>
                    </div>
                  )}

                  <div>
                    <label className={labelClass}>{copy.description}</label>
                    <textarea required rows={5} value={form.description} onChange={(e) => setForm((current) => ({ ...current, description: e.target.value }))} className={`${inputClass} resize-none`} />
                  </div>

                  <div className="grid gap-5 sm:grid-cols-3">
                    <div>
                      <label className={labelClass}>{copy.ticketMode}</label>
                      <select value={form.ticketMode} onChange={(e) => setForm((current) => ({ ...current, ticketMode: e.target.value as "free" | "paid" }))} className={inputClass}>
                        <option value="free">{copy.modes.free}</option>
                        <option value="paid">{copy.modes.paid}</option>
                      </select>
                    </div>
                    <div>
                      <label className={labelClass}>{copy.ticketPrice}</label>
                      <input type="number" min="0" step="0.01" value={form.ticketPrice} disabled={form.ticketMode !== "paid"} onChange={(e) => setForm((current) => ({ ...current, ticketPrice: e.target.value }))} className={`${inputClass} ${form.ticketMode !== "paid" ? "opacity-60" : ""}`} />
                    </div>
                    <div>
                      <label className={labelClass}>{copy.ticketCurrency}</label>
                      <input type="text" value={form.ticketCurrency} onChange={(e) => setForm((current) => ({ ...current, ticketCurrency: e.target.value.toUpperCase() }))} className={inputClass} />
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>{copy.visibility}</label>
                    <select value={form.visibility} onChange={(e) => setForm((current) => ({ ...current, visibility: e.target.value as "public" | "private" | "unlisted" }))} className={inputClass}>
                      <option value="public">{copy.visibilities.public}</option>
                      <option value="unlisted">{copy.visibilities.unlisted}</option>
                      <option value="private">{copy.visibilities.private}</option>
                    </select>
                  </div>
                </div>
              </div>

              {submitError ? (
                <p className={`rounded-xl px-4 py-3 text-sm font-medium ${isDark ? "bg-red-950/60 text-red-300" : "bg-red-50 text-red-600"}`}>
                  {submitError}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={isLoading}
                className={isDark
                  ? "w-full rounded-xl bg-white py-4 text-sm font-semibold text-black transition hover:bg-zinc-200 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
                  : "w-full rounded-xl bg-stone-950 py-4 text-sm font-semibold text-white transition hover:bg-stone-800 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"}
              >
                {isLoading ? copy.loading : copy.publish}
              </button>
            </form>
          )}
        </div>
      </section>

      <FooterSection />
    </main>
  );
}
