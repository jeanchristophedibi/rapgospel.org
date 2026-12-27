"use client";

import { useState } from "react";
import { NavbarSection } from "@/components/sections/navbar-section";
import { LpFooter } from "@/components/landing/lp-footer";
import { usePreferences } from "@/components/ui/preferences-provider";
import "@/components/landing/landing.css";

const contacts = [
  { label: "General enquiries", fr: "Questions générales", value: "hello@rapgospel.org", href: "mailto:hello@rapgospel.org" },
  { label: "Artist support", fr: "Aide aux artistes", value: "artists@rapgospel.org", href: "mailto:artists@rapgospel.org" },
  { label: "TikTok", value: "@rapgospel.org", href: "https://www.tiktok.com/@rapgospel.org" },
];

const subjects = ["General", "Artist support", "Events", "Press", "Other"]; // also the values accepted in ?sujet=
const subjectsFr: Record<string, string> = { General: "Général", "Artist support": "Aide aux artistes", Events: "Événements", Press: "Presse", Other: "Autre" };

export function ContactPage({ subject, artist }: { subject?: string; artist?: string } = {}) {
  const { locale } = usePreferences();
  const fr = locale === "fr";
  const [sent, setSent] = useState(false);
  const about = artist ? (fr ? `Demande pour l’artiste ${artist} : ` : `About the artist ${artist}: `) : "";
  const [form, setForm] = useState({ name: "", email: "", subject: subject && subjects.includes(subject) ? subject : subjects[0], message: about });

  const c = fr
    ? { kick: "Contact", title: "Contact", lead: "Une question, un projet ou un besoin de support ?", name: "Nom complet", email: "Adresse email", subject: "Sujet", message: "Message", send: "Envoyer", sent: "Presque fini", sentSub: "Ton application de messagerie s'est ouverte : envoie le message depuis celle-ci.", again: "Nouveau message", direct: "Nous contacter directement", namePh: "Jean Dupont", msgPh: "Ton message..." }
    : { kick: "Contact", title: "Contact", lead: "A question, a project, or need support?", name: "Full name", email: "Email address", subject: "Subject", message: "Message", send: "Send message", sent: "Almost done", sentSub: "Your mail app should have opened: send the message from there.", again: "New message", direct: "Reach out directly", namePh: "John Doe", msgPh: "Your message..." };

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    // shortcut: opens the visitor's mail client, no server-side inbox yet; upgrade with an API contact endpoint
    const to = form.subject === "Artist support" ? "artists@rapgospel.org" : "hello@rapgospel.org";
    const body = `${form.message}\n\n${form.name} <${form.email}>`;
    window.location.href = `mailto:${to}?subject=${encodeURIComponent(artist ? `${form.subject} · ${artist}` : form.subject)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  }

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setForm((f) => ({ ...f, [key]: e.target.value }));

  return (
    <>
      <NavbarSection />
      <div className="lp">
        <main>
          <section className="sub">
            <span className="echo" aria-hidden="true">Hello</span>
            <div className="wrap">
              <span className="kick mono">{c.kick}</span>
              <h1 className="disp">{c.title}</h1>
              <p className="lead">{c.lead}</p>
            </div>
          </section>

          <section className="sec">
            <div className="wrap two">
              <div className="card">
                {sent ? (
                  <div role="status">
                    <h2 className="disp" style={{ fontSize: "clamp(32px, 5vw, 56px)" }}>{c.sent}</h2>
                    <p style={{ marginTop: 16, color: "var(--mute)" }}>{c.sentSub}</p>
                    <button type="button" className="pill pill-out" style={{ marginTop: 24 }} onClick={() => { setSent(false); setForm({ name: "", email: "", subject: subjects[0], message: "" }); }}>{c.again}</button>
                  </div>
                ) : (
                  <form className="form" onSubmit={handleSubmit}>
                    <div className="row">
                      <div><label className="mono" htmlFor="c-name">{c.name}</label><input id="c-name" required autoComplete="name" value={form.name} onChange={set("name")} placeholder={c.namePh} /></div>
                      <div><label className="mono" htmlFor="c-email">{c.email}</label><input id="c-email" required type="email" autoComplete="email" value={form.email} onChange={set("email")} placeholder={fr ? "toi@exemple.com" : "you@email.com"} /></div>
                    </div>
                    <div><label className="mono" htmlFor="c-subject">{c.subject}</label><select id="c-subject" value={form.subject} onChange={set("subject")}>{subjects.map((s) => <option key={s} value={s}>{fr ? subjectsFr[s] : s}</option>)}</select></div>
                    <div><label className="mono" htmlFor="c-message">{c.message}</label><textarea id="c-message" required rows={5} value={form.message} onChange={set("message")} placeholder={c.msgPh} /></div>
                    <button type="submit" className="pill pill-lime">{c.send}</button>
                  </form>
                )}
              </div>

              <div className="card">
                <p className="mono lime">{c.direct}</p>
                <ul className="mails">
                  {contacts.map(({ label, fr: labelFr, value, href }) => (
                    <li key={label}><a href={href} {...(href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}><span className="mono">{fr && labelFr ? labelFr : label}</span><b>{value}</b></a></li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        </main>
        <LpFooter />
      </div>
    </>
  );
}
