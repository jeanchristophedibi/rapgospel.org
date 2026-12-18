"use client";

import { useRef, useState } from "react";
import { NavbarSection } from "@/components/sections/navbar-section";
import { FooterSection } from "@/components/sections/footer-section";
import { BackLink } from "@/components/ui/back-link";
import { usePreferences } from "@/components/ui/preferences-provider";
import { type SessionUser } from "@/lib/auth-constants";

export function ConversationNewPage({ user }: { user: SessionUser }) {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";
  const formRef = useRef<HTMLFormElement | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [preview, setPreview] = useState({ recipient: "", subject: "", message: "" });

  const copy = locale === "fr"
    ? {
        back: "Conversations",
        label: "Nouvelle conversation",
        title: "Demarrer un nouvel echange",
        sub: "Preparez un brief, une demande ou un suivi d'action avant l'integration de la vraie messagerie.",
        recipient: "Destinataire",
        subject: "Sujet",
        message: "Message",
        save: "Enregistrer le brouillon",
        preview: "Previsualiser",
        success: "Brouillon enregistre localement.",
        previewTitle: "Apercu",
        recipientPlaceholder: "RapGospel Admin",
        subjectPlaceholder: "Sujet de la conversation",
        messagePlaceholder: "Votre message...",
      }
    : {
        back: "Conversations",
        label: "New conversation",
        title: "Start a new thread",
        sub: "Prepare a brief, request, or follow-up before the real messaging backend is connected.",
        recipient: "Recipient",
        subject: "Subject",
        message: "Message",
        save: "Save draft",
        preview: "Preview",
        success: "Draft saved locally.",
        previewTitle: "Preview",
        recipientPlaceholder: "RapGospel Admin",
        subjectPlaceholder: "Conversation subject",
        messagePlaceholder: "Your message...",
      };

  const card = isDark ? "rounded-[2rem] border border-white/10 bg-zinc-950/85 p-6" : "rounded-[2rem] border border-stone-300 bg-white p-6";
  const inputClass = isDark ? "w-full rounded-2xl border border-white/10 bg-black/35 px-4 py-3 text-sm text-white outline-none transition focus:border-white/25" : "w-full rounded-2xl border border-stone-300 bg-stone-50 px-4 py-3 text-sm text-stone-950 outline-none transition focus:border-stone-500";

  function readForm() {
    const formData = new FormData(formRef.current ?? undefined);
    return {
      recipient: String(formData.get("recipient") || ""),
      subject: String(formData.get("subject") || ""),
      message: String(formData.get("message") || ""),
    };
  }

  function handlePreview() {
    setPreview(readForm());
    setSubmitted(false);
  }

  function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const draft = readForm();
    localStorage.setItem(`conversation-draft-${user.id}`, JSON.stringify(draft));
    setPreview(draft);
    setSubmitted(true);
  }

  return (
    <main className={isDark ? "min-h-screen bg-black pb-24 text-white" : "min-h-screen bg-stone-100 pb-24 text-stone-950"}>
      <NavbarSection />

      <section className="px-4 py-10 sm:px-8">
        <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
          <form ref={formRef} onSubmit={handleSave} className="space-y-6">
            <BackLink href="/conversations" label={copy.back} isDark={isDark} />

            <div className={card}>
              <p className={isDark ? "text-xs uppercase tracking-[0.22em] text-zinc-500" : "text-xs uppercase tracking-[0.22em] text-stone-500"}>{copy.label}</p>
              <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">{copy.title}</h1>
              <p className={isDark ? "mt-3 text-sm leading-7 text-zinc-300" : "mt-3 text-sm leading-7 text-stone-600"}>{copy.sub}</p>
            </div>

            <div className={card}>
              <div className="space-y-4">
                <input name="recipient" placeholder={copy.recipientPlaceholder} className={inputClass} defaultValue="RapGospel Admin" />
                <input name="subject" placeholder={copy.subjectPlaceholder} className={inputClass} />
                <textarea name="message" rows={7} placeholder={copy.messagePlaceholder} className={`${inputClass} resize-none`} />
              </div>
              <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <button type="submit" className="w-full rounded-full bg-[#e72f89] px-5 py-3 text-sm font-semibold text-white transition hover:brightness-110 sm:w-auto">
                  {copy.save}
                </button>
                <button type="button" onClick={handlePreview} className={isDark ? "w-full rounded-full border border-white/15 px-5 py-3 text-sm font-semibold text-zinc-200 transition hover:border-white/30 sm:w-auto" : "w-full rounded-full border border-stone-300 px-5 py-3 text-sm font-semibold text-stone-700 transition hover:border-stone-500 sm:w-auto"}>
                  {copy.preview}
                </button>
              </div>
            </div>
          </form>

          <aside className="order-first space-y-6 lg:order-none">
            <div className={card}>
              <h2 className="text-lg font-semibold">{copy.previewTitle}</h2>
              <div className="mt-4 space-y-3">
                <div className={isDark ? "rounded-2xl border border-white/10 bg-black/35 p-4" : "rounded-2xl border border-stone-300 bg-stone-50 p-4"}>
                  <p className={isDark ? "text-xs uppercase tracking-[0.18em] text-zinc-500" : "text-xs uppercase tracking-[0.18em] text-stone-500"}>{copy.recipient}</p>
                  <p className="mt-2 text-sm font-semibold">{preview.recipient || "..."}</p>
                </div>
                <div className={isDark ? "rounded-2xl border border-white/10 bg-black/35 p-4" : "rounded-2xl border border-stone-300 bg-stone-50 p-4"}>
                  <p className={isDark ? "text-xs uppercase tracking-[0.18em] text-zinc-500" : "text-xs uppercase tracking-[0.18em] text-stone-500"}>{copy.subject}</p>
                  <p className="mt-2 text-sm font-semibold">{preview.subject || "..."}</p>
                </div>
                <div className={isDark ? "rounded-2xl border border-white/10 bg-black/35 p-4" : "rounded-2xl border border-stone-300 bg-stone-50 p-4"}>
                  <p className={isDark ? "text-xs uppercase tracking-[0.18em] text-zinc-500" : "text-xs uppercase tracking-[0.18em] text-stone-500"}>{copy.message}</p>
                  <p className={isDark ? "mt-2 text-sm leading-7 text-zinc-300" : "mt-2 text-sm leading-7 text-stone-700"}>{preview.message || "..."}</p>
                </div>
                {submitted ? <p className="text-sm font-semibold text-[#e72f89]">{copy.success}</p> : null}
              </div>
            </div>
          </aside>
        </div>
      </section>

      <FooterSection />
    </main>
  );
}
