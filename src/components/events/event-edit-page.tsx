"use client";

import { useState } from "react";
import { type SessionUser } from "@/lib/auth-constants";
import { EventManagementShell } from "@/components/events/event-management-shell";
import { usePreferences } from "@/components/ui/preferences-provider";

function formatEventTitleFromSlug(slug: string) {
  return slug
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function EventEditPage({ slug, user }: { slug: string; user: SessionUser }) {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";
  const eventTitle = formatEventTitleFromSlug(slug) || (locale === "fr" ? "Événement" : "Event");
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({
    title: eventTitle,
    venue: "",
    city: "",
    description: "",
  });

  const card = isDark ? "rounded-[1.75rem] border border-white/10 bg-zinc-950/85 p-5 sm:p-6" : "rounded-[1.75rem] border border-stone-200 bg-white p-5 sm:p-6";
  const inputClass = isDark ? "w-full rounded-2xl border border-white/10 bg-black/35 px-4 py-3 text-sm text-white outline-none transition focus:border-white/25" : "w-full rounded-2xl border border-stone-300 bg-stone-50 px-4 py-3 text-sm text-stone-950 outline-none transition focus:border-stone-500";
  const copy = locale === "fr"
    ? {
        title: "Modifier l'événement",
        sub: "Mettez à jour les informations principales avant le branchement API.",
        save: "Enregistrer les modifications",
        saved: "Modifications enregistrees",
      }
    : {
        title: "Edit event",
        sub: "Update the core event details before the API is connected.",
        save: "Save changes",
        saved: "Changes saved",
      };

  function handleSubmit(eventForm: React.FormEvent<HTMLFormElement>) {
    eventForm.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2200);
  }

  return (
    <EventManagementShell slug={slug}>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className={card}>
          <p className={isDark ? "text-xs uppercase tracking-[0.22em] text-zinc-500" : "text-xs uppercase tracking-[0.22em] text-stone-500"}>{copy.title}</p>
          <h2 className="mt-3 text-2xl font-black tracking-tight sm:text-3xl">{form.title}</h2>
          <p className={isDark ? "mt-3 text-sm leading-7 text-zinc-300" : "mt-3 text-sm leading-7 text-stone-600"}>{copy.sub}</p>
          <p className={isDark ? "mt-3 text-xs text-zinc-500" : "mt-3 text-xs text-stone-500"}>@{user.name} · {user.role}</p>
        </div>

        <div className={card}>
          <div className="grid gap-4 md:grid-cols-2">
            <input aria-label="Event title" className={inputClass} value={form.title} onChange={(e) => setForm((value) => ({ ...value, title: e.target.value }))} />
            <input aria-label="Venue" className={inputClass} value={form.venue} onChange={(e) => setForm((value) => ({ ...value, venue: e.target.value }))} />
            <input aria-label="City" className={inputClass} value={form.city} onChange={(e) => setForm((value) => ({ ...value, city: e.target.value }))} />
            <input aria-label="Event start" className={inputClass} value="" readOnly placeholder={locale === "fr" ? "Date a venir via API" : "Date coming from API"} />
          </div>
          <textarea rows={6} className={`${inputClass} mt-4 resize-none`} value={form.description} onChange={(e) => setForm((value) => ({ ...value, description: e.target.value }))} />
          <button type="submit" className="mt-5 w-full rounded-full bg-[#e72f89] px-5 py-3 text-sm font-semibold text-white transition hover:brightness-110 sm:w-auto">
            {saved ? copy.saved : copy.save}
          </button>
        </div>
      </form>
    </EventManagementShell>
  );
}
