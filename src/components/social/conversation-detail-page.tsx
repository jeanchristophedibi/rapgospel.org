"use client";

import { NavbarSection } from "@/components/sections/navbar-section";
import { FooterSection } from "@/components/sections/footer-section";
import { BackLink } from "@/components/ui/back-link";
import { usePreferences } from "@/components/ui/preferences-provider";
import { type SessionUser } from "@/lib/auth-constants";

export function ConversationDetailPage({ user, id }: { user: SessionUser; id: string }) {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";

  return (
    <main className={isDark ? "min-h-screen bg-black pb-24 text-white" : "min-h-screen bg-stone-100 pb-24 text-stone-950"}>
      <NavbarSection />

      <section className="px-4 py-10 sm:px-8">
        <div className="mx-auto max-w-5xl">
          <BackLink
            href="/conversations"
            label={locale === "fr" ? "Retour aux conversations" : "Back to conversations"}
            isDark={isDark}
          />

          <div className={isDark ? "mt-6 rounded-[2rem] border border-white/10 bg-zinc-950/85 p-6" : "mt-6 rounded-[2rem] border border-stone-300 bg-white p-6"}>
            <p className={isDark ? "text-xs uppercase tracking-[0.22em] text-zinc-500" : "text-xs uppercase tracking-[0.22em] text-stone-500"}>
              #{id}
            </p>
            <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">
              {locale === "fr" ? "Conversation indisponible" : "Conversation unavailable"}
            </h1>
            <p className={isDark ? "mt-3 text-sm leading-7 text-zinc-300" : "mt-3 text-sm leading-7 text-stone-600"}>
              {locale === "fr"
                ? `Cette vue sera remplie quand l'API conversation sera disponible pour ${user.name}.`
                : `This view will be populated once the conversation API is available for ${user.name}.`}
            </p>
          </div>
        </div>
      </section>

      <FooterSection />
    </main>
  );
}
