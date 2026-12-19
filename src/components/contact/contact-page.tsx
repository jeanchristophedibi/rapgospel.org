"use client";

import { useState } from "react";
import Link from "next/link";
import { NavbarSection } from "@/components/sections/navbar-section";
import { FooterSection } from "@/components/sections/footer-section";
import { usePreferences } from "@/components/ui/preferences-provider";

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function TikTokIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.73a4.85 4.85 0 0 1-1-.04z" />
    </svg>
  );
}

const contacts = [
  { label: "General enquiries", value: "hello@rapgospel.org", Icon: MailIcon },
  { label: "Artist support", value: "artists@rapgospel.org", Icon: MailIcon },
  { label: "Instagram", value: "@rapgospel", Icon: InstagramIcon },
  { label: "TikTok", value: "@rapgospel", Icon: TikTokIcon },
];

const subjects = ["General", "Artist support", "Events", "Press", "Other"];

export function ContactPage() {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";

  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", subject: subjects[0], message: "" });

  const copy = locale === "fr"
    ? {
        title: "Contact",
        sub: "Une question, un projet ou un besoin de support ?",
        name: "Nom complet",
        email: "Adresse email",
        subject: "Sujet",
        message: "Message",
        send: "Envoyer",
        sent: "Presque fini",
        sentSub: "Ton application de messagerie s'est ouverte : envoie le message depuis celle-ci.",
        back: "Accueil",
        reachOut: "Nous contacter directement",
      }
    : {
        title: "Contact",
        sub: "A question, a project, or need support?",
        name: "Full name",
        email: "Email address",
        subject: "Subject",
        message: "Message",
        send: "Send message",
        sent: "Almost done",
        sentSub: "Your mail app should have opened: send the message from there.",
        back: "Home",
        reachOut: "Reach out directly",
      };

  const card = isDark
    ? "rounded-[1.75rem] border border-white/10 bg-zinc-950/85 p-6 md:p-8"
    : "rounded-[1.75rem] border border-stone-200 bg-white p-6 md:p-8";

  const inputClass = isDark
    ? "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-zinc-600 outline-none transition focus:border-white/30 focus:ring-0"
    : "w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-950 placeholder-stone-400 outline-none transition focus:border-stone-400";

  const labelClass = isDark ? "mb-1.5 block text-xs font-semibold uppercase tracking-[0.15em] text-zinc-400" : "mb-1.5 block text-xs font-semibold uppercase tracking-[0.15em] text-stone-500";

  const muted = isDark ? "text-zinc-400" : "text-stone-500";

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    // shortcut: opens the visitor's mail client, no server-side inbox yet; upgrade with an API contact endpoint
    const to = form.subject === "Artist support" ? "artists@rapgospel.org" : "hello@rapgospel.org";
    const body = `${form.message}\n\n${form.name} <${form.email}>`;
    window.location.href = `mailto:${to}?subject=${encodeURIComponent(form.subject)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  }

  return (
    <main className={isDark ? "min-h-screen bg-black text-white" : "min-h-screen bg-stone-100 text-stone-950"}>
      <NavbarSection />

      <section className="px-4 py-10 sm:px-8">
        <div className="mx-auto max-w-5xl">

          <Link
            href="/"
            className={`inline-flex items-center gap-1.5 text-sm transition ${isDark ? "text-zinc-400 hover:text-white" : "text-stone-500 hover:text-stone-950"}`}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-3.5 w-3.5"><path d="m15 18-6-6 6-6" /></svg>
            {copy.back}
          </Link>

          <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">

            {/* Form */}
            <div className={card}>
              <p className={`text-xs uppercase tracking-[0.2em] ${isDark ? "text-zinc-500" : "text-stone-400"}`}>Contact</p>
              <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">{copy.title}</h1>
              <p className={`mt-2 text-sm ${muted}`}>{copy.sub}</p>

              {sent ? (
                <div className={`mt-8 rounded-2xl border p-8 text-center ${isDark ? "border-white/10 bg-white/5" : "border-stone-200 bg-stone-50"}`}>
                  <p className="text-2xl font-black tracking-tight">{copy.sent}</p>
                  <p className={`mt-3 text-sm ${muted}`}>{copy.sentSub}</p>
                  <button
                    type="button"
                    onClick={() => { setSent(false); setForm({ name: "", email: "", subject: subjects[0], message: "" }); }}
                    className={`mt-6 rounded-xl border px-5 py-2.5 text-sm font-semibold transition ${isDark ? "border-white/15 text-zinc-200 hover:border-white/30" : "border-stone-300 text-stone-700 hover:border-stone-500"}`}
                  >
                    {locale === "fr" ? "Nouveau message" : "New message"}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label className={labelClass}>{copy.name}</label>
                      <input
                        required
                        type="text"
                        value={form.name}
                        onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                        placeholder={locale === "fr" ? "Jean Dupont" : "John Doe"}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>{copy.email}</label>
                      <input
                        required
                        type="email"
                        value={form.email}
                        onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                        placeholder="you@email.com"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>{copy.subject}</label>
                    <select
                      value={form.subject}
                      onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
                      className={inputClass}
                    >
                      {subjects.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>{copy.message}</label>
                    <textarea
                      required
                      rows={5}
                      value={form.message}
                      onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                      placeholder={locale === "fr" ? "Ton message..." : "Your message..."}
                      className={`${inputClass} resize-none`}
                    />
                  </div>

                  <button
                    type="submit"
                    className={isDark
                      ? "w-full rounded-xl bg-white py-3 text-sm font-semibold text-black transition hover:bg-zinc-200 active:scale-95"
                      : "w-full rounded-xl bg-stone-950 py-3 text-sm font-semibold text-white transition hover:bg-stone-800 active:scale-95"}
                  >
                    {copy.send}
                  </button>
                </form>
              )}
            </div>

            {/* Sidebar contacts */}
            <div className="order-first space-y-4 lg:order-none">
              <div className={card}>
                <p className={`text-xs uppercase tracking-[0.2em] ${isDark ? "text-zinc-500" : "text-stone-400"}`}>{copy.reachOut}</p>
                <div className="mt-5 space-y-3">
                  {contacts.map(({ label, value, Icon }) => (
                    <div key={label} className={`flex items-center gap-4 rounded-2xl border p-4 ${isDark ? "border-white/10 bg-black/35" : "border-stone-200 bg-stone-50"}`}>
                      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${isDark ? "border-white/10 bg-white/5 text-zinc-300" : "border-stone-200 bg-stone-100 text-stone-600"}`}>
                        <Icon />
                      </div>
                      <div className="min-w-0">
                        <p className={`text-xs uppercase tracking-[0.15em] ${isDark ? "text-zinc-500" : "text-stone-400"}`}>{label}</p>
                        <p className="truncate text-sm font-semibold">{value}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className={`${card} space-y-2`}>
                <p className={`text-xs uppercase tracking-[0.2em] ${isDark ? "text-zinc-500" : "text-stone-400"}`}>Response time</p>
                <p className="text-xl font-black tracking-tight">Under 48h</p>
                <p className={`text-sm ${muted}`}>{locale === "fr" ? "Nous répondons du lundi au vendredi." : "We respond Monday to Friday."}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <FooterSection />
    </main>
  );
}
