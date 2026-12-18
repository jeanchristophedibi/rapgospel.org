"use client";

import { useRef, useState } from "react";
import { NavbarSection } from "@/components/sections/navbar-section";
import { FooterSection } from "@/components/sections/footer-section";
import { useAuth } from "@/components/auth/auth-provider";
import { usePreferences } from "@/components/ui/preferences-provider";

const formats = ["In person", "Live stream", "Hybrid"] as const;
const ticketModes = ["Free", "Paid", "Invite only"] as const;
const currencies = ["EUR", "USD", "GBP", "XOF"] as const;

function CalendarPlusIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18M12 14v5M9.5 16.5h5" />
    </svg>
  );
}

function BroadcastIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <path d="M2 8a15 15 0 0 1 20 0" />
      <path d="M5 12a10 10 0 0 1 14 0" />
      <path d="M8.5 15.5a5 5 0 0 1 7 0" />
      <circle cx="12" cy="19" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function CreateEventPage() {
  const { locale, theme } = usePreferences();
  const { user } = useAuth();
  const isDark = theme === "dark";
  const formRef = useRef<HTMLFormElement | null>(null);
  const [format, setFormat] = useState<(typeof formats)[number]>("Hybrid");
  const [ticketMode, setTicketMode] = useState<(typeof ticketModes)[number]>("Paid");
  const [currency, setCurrency] = useState<(typeof currencies)[number]>("EUR");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [preview, setPreview] = useState<Record<string, string> | null>(null);

  const copy = locale === "fr"
    ? {
        eyebrow: "Calendrier artiste",
        title: "Create an event",
        subtitle: "Construisez votre page event, vos acces live et vos informations de billetterie avant le branchement backend final.",
        basics: "Event basics",
        access: "Access & ticketing",
        production: "Production details",
        titleLabel: "Nom de l'evenement",
        hostLabel: "Host / collectf",
        dateLabel: "Date",
        timeLabel: "Heure",
        venueLabel: "Lieu",
        cityLabel: "Ville",
        streamLabel: "Streaming link",
        descriptionLabel: "Description",
        lineupLabel: "Line-up",
        formatLabel: "Format",
        ticketModeLabel: "Access mode",
        priceLabel: "Ticket price",
        currencyLabel: "Devise",
        capacityLabel: "Capacity",
        notesLabel: "Production notes",
        placeholders: {
          title: "Rap Gospel Night",
          host: user?.name ?? "RapGospel Collective",
          date: "2026-05-11",
          time: "20:00",
          venue: "The Upper Room",
          city: "Paris",
          stream: "https://live.rapgospel.org/rap-gospel-night",
          description: "Describe the concept, the artists involved, the promise of the event, and why people should show up.",
          lineup: "kdo, sion, deborah, Kingdom Talk live set",
          price: "18",
          capacity: "240",
          notes: "Doors 19:00, prayer room backstage, live stream check at 18:00.",
        },
        ctaPrimary: "Save event draft",
        ctaSecondary: "Preview event page",
        checklistTitle: "Launch checklist",
        previewTitle: "Apercu event",
        saved: "Event draft saved locally.",
        previewReady: "Event preview updated from your current draft.",
        checklist: [
          "Confirm your venue or streaming destination.",
          "Decide whether access is free, paid, or invite only.",
          "Prepare host, lineup, and event notes for the detail page.",
        ],
        statusTitle: "Event setup",
        statusText: "This screen is frontend only for now. It defines the creation flow and the fields the backend will persist later.",
      }
    : {
        eyebrow: "Artist calendar",
        title: "Create an event",
        subtitle: "Build your event page, live access, and ticketing details before the final backend wiring lands.",
        basics: "Event basics",
        access: "Access & ticketing",
        production: "Production details",
        titleLabel: "Event name",
        hostLabel: "Host / collective",
        dateLabel: "Date",
        timeLabel: "Time",
        venueLabel: "Venue",
        cityLabel: "City",
        streamLabel: "Streaming link",
        descriptionLabel: "Description",
        lineupLabel: "Line-up",
        formatLabel: "Format",
        ticketModeLabel: "Access mode",
        priceLabel: "Ticket price",
        currencyLabel: "Currency",
        capacityLabel: "Capacity",
        notesLabel: "Production notes",
        placeholders: {
          title: "Rap Gospel Night",
          host: user?.name ?? "RapGospel Collective",
          date: "2026-05-11",
          time: "20:00",
          venue: "The Upper Room",
          city: "Paris",
          stream: "https://live.rapgospel.org/rap-gospel-night",
          description: "Describe the concept, the artists involved, the promise of the event, and why people should show up.",
          lineup: "kdo, sion, deborah, Kingdom Talk live set",
          price: "18",
          capacity: "240",
          notes: "Doors 19:00, prayer room backstage, live stream check at 18:00.",
        },
        ctaPrimary: "Save event draft",
        ctaSecondary: "Preview event page",
        checklistTitle: "Launch checklist",
        previewTitle: "Event preview",
        saved: "Event draft saved locally.",
        previewReady: "Event preview updated from your current draft.",
        checklist: [
          "Confirm your venue or streaming destination.",
          "Decide whether access is free, paid, or invite only.",
          "Prepare host, lineup, and event notes for the detail page.",
        ],
        statusTitle: "Event setup",
        statusText: "This is frontend only for now. It defines the event creation flow and the fields the backend will persist later.",
      };

  const shell = isDark ? "min-h-screen bg-black text-white" : "min-h-screen bg-stone-100 text-stone-950";
  const card = isDark ? "rounded-[2rem] border border-white/10 bg-zinc-950/85" : "rounded-[2rem] border border-stone-200 bg-white";
  const field = isDark
    ? "w-full rounded-2xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white outline-none transition placeholder:text-zinc-500 focus:border-white/30"
    : "w-full rounded-2xl border border-stone-300 bg-white px-4 py-3 text-sm text-stone-950 outline-none transition placeholder:text-stone-400 focus:border-stone-500";

  const readDraft = () => {
    const form = formRef.current;

    if (!form) {
      return null;
    }

    const data = new FormData(form);

    return {
      title: String(data.get("title") ?? ""),
      host: String(data.get("host") ?? ""),
      date: String(data.get("date") ?? ""),
      time: String(data.get("time") ?? ""),
      venue: String(data.get("venue") ?? ""),
      city: String(data.get("city") ?? ""),
      stream: String(data.get("stream") ?? ""),
      description: String(data.get("description") ?? ""),
      lineup: String(data.get("lineup") ?? ""),
      notes: String(data.get("notes") ?? ""),
      capacity: String(data.get("capacity") ?? ""),
      price: String(data.get("price") ?? ""),
      format,
      ticketMode,
      currency,
    };
  };

  const handleSave = () => {
    const draft = readDraft();

    if (!draft) {
      return;
    }

    window.localStorage.setItem("rg-event-draft", JSON.stringify({ ...draft, savedAt: new Date().toISOString() }));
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
              <BroadcastIcon />
              {copy.eyebrow}
            </div>
            <h1 className="mt-5 text-3xl font-black tracking-tight sm:text-4xl md:text-6xl">{copy.title}</h1>
            <p className={isDark ? "mt-4 max-w-2xl text-base leading-7 text-zinc-400" : "mt-4 max-w-2xl text-base leading-7 text-stone-600"}>{copy.subtitle}</p>
          </div>

          <form ref={formRef} className="mt-8 grid gap-6 xl:mt-10 xl:grid-cols-[minmax(0,1fr)_22rem]">
            <div className="space-y-6">
              <section className={`${card} p-6 md:p-8`}>
                <div className="flex items-center gap-3">
                  <div className={isDark ? "flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-white" : "flex h-11 w-11 items-center justify-center rounded-2xl bg-stone-950 text-white"}>
                    <CalendarPlusIcon />
                  </div>
                  <p className="text-lg font-bold">{copy.basics}</p>
                </div>

                <div className="mt-6 grid gap-4 md:grid-cols-2">
                  <div className="md:col-span-2">
                    <label className={isDark ? "mb-2 block text-sm text-zinc-300" : "mb-2 block text-sm text-stone-700"}>{copy.titleLabel}</label>
                    <input name="title" className={field} defaultValue={copy.placeholders.title} />
                  </div>
                  <div>
                    <label className={isDark ? "mb-2 block text-sm text-zinc-300" : "mb-2 block text-sm text-stone-700"}>{copy.hostLabel}</label>
                    <input name="host" className={field} defaultValue={copy.placeholders.host} />
                  </div>
                  <div>
                    <label className={isDark ? "mb-2 block text-sm text-zinc-300" : "mb-2 block text-sm text-stone-700"}>{copy.formatLabel}</label>
                    <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
                      {formats.map((item) => (
                        <button
                          key={item}
                          type="button"
                          onClick={() => setFormat(item)}
                          className={format === item
                            ? "shrink-0 rounded-full bg-brand-600 px-4 py-2 text-xs font-semibold text-white"
                            : isDark
                              ? "shrink-0 rounded-full border border-white/10 px-4 py-2 text-xs font-semibold text-zinc-300 transition hover:border-white/25 hover:text-white"
                              : "shrink-0 rounded-full border border-stone-300 px-4 py-2 text-xs font-semibold text-stone-700 transition hover:border-stone-500 hover:text-stone-950"}
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className={isDark ? "mb-2 block text-sm text-zinc-300" : "mb-2 block text-sm text-stone-700"}>{copy.dateLabel}</label>
                    <input name="date" type="date" className={field} defaultValue={copy.placeholders.date} />
                  </div>
                  <div>
                    <label className={isDark ? "mb-2 block text-sm text-zinc-300" : "mb-2 block text-sm text-stone-700"}>{copy.timeLabel}</label>
                    <input name="time" type="time" className={field} defaultValue={copy.placeholders.time} />
                  </div>
                  <div>
                    <label className={isDark ? "mb-2 block text-sm text-zinc-300" : "mb-2 block text-sm text-stone-700"}>{copy.venueLabel}</label>
                    <input name="venue" className={field} defaultValue={copy.placeholders.venue} />
                  </div>
                  <div>
                    <label className={isDark ? "mb-2 block text-sm text-zinc-300" : "mb-2 block text-sm text-stone-700"}>{copy.cityLabel}</label>
                    <input name="city" className={field} defaultValue={copy.placeholders.city} />
                  </div>
                  <div className="md:col-span-2">
                    <label className={isDark ? "mb-2 block text-sm text-zinc-300" : "mb-2 block text-sm text-stone-700"}>{copy.descriptionLabel}</label>
                    <textarea name="description" className={`${field} min-h-32 resize-none`} defaultValue={copy.placeholders.description} />
                  </div>
                </div>
              </section>

              <section className={`${card} p-6 md:p-8`}>
                <p className="text-lg font-bold">{copy.access}</p>
                <div className="mt-6 grid gap-4 md:grid-cols-2">
                  <div>
                    <label className={isDark ? "mb-2 block text-sm text-zinc-300" : "mb-2 block text-sm text-stone-700"}>{copy.ticketModeLabel}</label>
                    <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
                      {ticketModes.map((mode) => (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => setTicketMode(mode)}
                          className={ticketMode === mode
                            ? "shrink-0 rounded-full bg-white px-4 py-2 text-xs font-semibold text-black"
                            : isDark
                              ? "shrink-0 rounded-full border border-white/10 px-4 py-2 text-xs font-semibold text-zinc-300 transition hover:border-white/25 hover:text-white"
                              : "shrink-0 rounded-full border border-stone-300 px-4 py-2 text-xs font-semibold text-stone-700 transition hover:border-stone-500 hover:text-stone-950"}
                        >
                          {mode}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_7rem] md:col-span-2">
                    <div>
                      <label className={isDark ? "mb-2 block text-sm text-zinc-300" : "mb-2 block text-sm text-stone-700"}>{copy.priceLabel}</label>
                      <input name="price" type="number" min="0" step="0.01" className={field} defaultValue={copy.placeholders.price} />
                    </div>
                    <div>
                      <label className={isDark ? "mb-2 block text-sm text-zinc-300" : "mb-2 block text-sm text-stone-700"}>{copy.currencyLabel}</label>
                      <select className={field} value={currency} onChange={(event) => setCurrency(event.target.value as (typeof currencies)[number])}>
                        {currencies.map((item) => (
                          <option key={item} value={item}>{item}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className={isDark ? "mb-2 block text-sm text-zinc-300" : "mb-2 block text-sm text-stone-700"}>{copy.capacityLabel}</label>
                    <input name="capacity" className={field} defaultValue={copy.placeholders.capacity} />
                  </div>
                  <div>
                    <label className={isDark ? "mb-2 block text-sm text-zinc-300" : "mb-2 block text-sm text-stone-700"}>{copy.streamLabel}</label>
                    <input name="stream" className={field} defaultValue={copy.placeholders.stream} />
                  </div>
                </div>
              </section>

              <section className={`${card} p-6 md:p-8`}>
                <p className="text-lg font-bold">{copy.production}</p>
                <div className="mt-6 grid gap-4">
                  <div>
                    <label className={isDark ? "mb-2 block text-sm text-zinc-300" : "mb-2 block text-sm text-stone-700"}>{copy.lineupLabel}</label>
                    <textarea name="lineup" className={`${field} min-h-24 resize-none`} defaultValue={copy.placeholders.lineup} />
                  </div>
                  <div>
                    <label className={isDark ? "mb-2 block text-sm text-zinc-300" : "mb-2 block text-sm text-stone-700"}>{copy.notesLabel}</label>
                    <textarea name="notes" className={`${field} min-h-32 resize-none`} defaultValue={copy.placeholders.notes} />
                  </div>
                </div>
              </section>
            </div>

            <aside className="order-first space-y-6 xl:order-none">
              <section className={`${card} p-6`}>
                <p className="text-lg font-bold">{copy.statusTitle}</p>
                <p className={isDark ? "mt-3 text-sm leading-6 text-zinc-400" : "mt-3 text-sm leading-6 text-stone-600"}>{copy.statusText}</p>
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

              {preview ? (
                <section className={`${card} p-6`}>
                  <p className="text-lg font-bold">{copy.previewTitle}</p>
                  <div className="mt-4 space-y-3">
                    <div>
                      <p className={isDark ? "text-xs uppercase tracking-[0.2em] text-zinc-500" : "text-xs uppercase tracking-[0.2em] text-stone-400"}>{preview.format} · {preview.ticketMode}</p>
                      <p className="mt-2 text-2xl font-black tracking-tight">{preview.title || copy.placeholders.title}</p>
                      <p className={isDark ? "mt-1 text-sm text-zinc-500" : "mt-1 text-sm text-stone-500"}>{preview.date} · {preview.time}</p>
                    </div>
                    <p className={isDark ? "text-sm leading-6 text-zinc-400" : "text-sm leading-6 text-stone-600"}>{preview.description || copy.placeholders.description}</p>
                    <div className={isDark ? "rounded-2xl border border-white/10 bg-black/35 px-4 py-3 text-sm text-zinc-300" : "rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-700"}>
                      {preview.price} {preview.currency} · {preview.venue || "Venue TBA"}{preview.city ? `, ${preview.city}` : ""}
                    </div>
                  </div>
                </section>
              ) : null}

              <section className={`${card} p-6`}>
                <p className="text-lg font-bold">{copy.checklistTitle}</p>
                <ul className="mt-4 space-y-3">
                  {copy.checklist.map((item) => (
                    <li key={item} className={isDark ? "text-sm leading-6 text-zinc-400" : "text-sm leading-6 text-stone-600"}>
                      {item}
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
