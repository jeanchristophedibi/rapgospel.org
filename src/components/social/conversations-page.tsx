"use client";

import Link from "next/link";
import { NavbarSection } from "@/components/sections/navbar-section";
import { FooterSection } from "@/components/sections/footer-section";
import { usePreferences } from "@/components/ui/preferences-provider";
import { type SessionUser } from "@/lib/auth-constants";

export function ConversationsPage({ user }: { user: SessionUser }) {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";
  const conversations: Array<{
    id: string;
    subject: string;
    preview: string;
    unreadCount: number;
    participants: string[];
    updatedAt: string;
  }> = [];
  const dateLocale = locale === "fr" ? "fr-FR" : "en-US";

  const copy = locale === "fr"
    ? {
        label: "Messagerie",
        title: "Conversations et suivi",
        sub: "Retrouvez vos echanges avec l'equipe, les artistes et les organisateurs dès que l'API messagerie sera branchée.",
        cta: "Nouvelle conversation",
        unread: "non lus",
        open: "Ouvrir",
        empty: "Aucune conversation disponible pour le moment.",
      }
    : {
        label: "Messaging",
        title: "Conversations and follow-up",
        sub: "Review your threads with the team, artists, and event organizers once the messaging API is connected.",
        cta: "New conversation",
        unread: "unread",
        open: "Open",
        empty: "No conversations available yet.",
      };

  return (
    <main className={isDark ? "min-h-screen bg-black pb-24 text-white" : "min-h-screen bg-stone-100 pb-24 text-stone-950"}>
      <NavbarSection />

      <section className="px-4 py-10 sm:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <p className={isDark ? "text-xs uppercase tracking-[0.22em] text-zinc-500" : "text-xs uppercase tracking-[0.22em] text-stone-500"}>{copy.label}</p>
              <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl md:text-5xl">{copy.title}</h1>
              <p className={isDark ? "mt-3 max-w-3xl text-sm leading-7 text-zinc-300" : "mt-3 max-w-3xl text-sm leading-7 text-stone-600"}>{copy.sub}</p>
            </div>
            <Link href="/conversations/new" className="inline-flex w-full items-center justify-center rounded-full bg-[#e72f89] px-5 py-3 text-sm font-semibold text-white transition hover:brightness-110 md:w-auto">
              {copy.cta}
            </Link>
          </div>

          <div className="mt-8 space-y-4">
            {conversations.length === 0 ? (
              <div className={isDark ? "rounded-[2rem] border border-dashed border-white/15 bg-zinc-950/85 p-8 text-sm text-zinc-300" : "rounded-[2rem] border border-dashed border-stone-300 bg-white p-8 text-sm text-stone-700"}>
                {copy.empty}
              </div>
            ) : (
              conversations.map((conversation) => (
                <Link
                  key={conversation.id}
                  href={`/conversations/${conversation.id}`}
                  className={isDark ? "block rounded-[2rem] border border-white/10 bg-zinc-950/85 p-6 transition hover:border-white/20" : "block rounded-[2rem] border border-stone-300 bg-white p-6 transition hover:border-stone-500"}
                >
                  <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-3">
                        <h2 className="text-xl font-black tracking-tight sm:text-2xl">{conversation.subject}</h2>
                        {conversation.unreadCount > 0 ? (
                          <span className="rounded-full bg-[#e72f89] px-3 py-1 text-xs font-semibold text-white">
                            {conversation.unreadCount} {copy.unread}
                          </span>
                        ) : null}
                      </div>
                      <p className={isDark ? "mt-3 text-sm leading-7 text-zinc-300" : "mt-3 text-sm leading-7 text-stone-600"}>{conversation.preview}</p>
                      <p className={isDark ? "mt-4 text-xs uppercase tracking-[0.18em] text-zinc-500" : "mt-4 text-xs uppercase tracking-[0.18em] text-stone-500"}>
                        {conversation.participants.join(" · ")}
                      </p>
                    </div>
                    <div className="shrink-0 text-left md:text-right">
                      <p className={isDark ? "text-xs text-zinc-500" : "text-xs text-stone-500"}>
                        {new Date(conversation.updatedAt).toLocaleString(dateLocale, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                      </p>
                      <p className="mt-4 text-sm font-semibold text-[#e72f89]">{copy.open}</p>
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      </section>

      <FooterSection />
    </main>
  );
}
