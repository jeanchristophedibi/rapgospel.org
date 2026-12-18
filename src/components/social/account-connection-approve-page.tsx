"use client";

import { NavbarSection } from "@/components/sections/navbar-section";
import { FooterSection } from "@/components/sections/footer-section";
import { BackLink } from "@/components/ui/back-link";
import { usePreferences } from "@/components/ui/preferences-provider";

export function AccountConnectionApprovePage({ id }: { id: string }) {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";

  const copy = locale === "fr"
    ? {
        back: "Connexions de comptes",
        title: "Validation de connexion indisponible",
        body: "Cette page sera active dès que le flux OAuth et la modération seront branchés.",
      }
    : {
        back: "Account connections",
        title: "Connection approval unavailable",
        body: "This page will become active once OAuth and moderation endpoints are connected.",
      };

  return (
    <main className={isDark ? "min-h-screen bg-black pb-24 text-white" : "min-h-screen bg-stone-100 pb-24 text-stone-950"}>
      <NavbarSection />

      <section className="px-4 py-12 sm:px-8">
        <div className="mx-auto max-w-3xl">
          <BackLink href="/account_connections" label={copy.back} isDark={isDark} />

          <div className={isDark ? "mt-6 rounded-[2rem] border border-white/10 bg-zinc-950/85 p-6" : "mt-6 rounded-[2rem] border border-stone-300 bg-white p-6"}>
            <p className={isDark ? "text-xs uppercase tracking-[0.22em] text-zinc-500" : "text-xs uppercase tracking-[0.22em] text-stone-500"}>{copy.title}</p>
            <h1 className="mt-3 text-4xl font-black tracking-tight">#{id}</h1>
            <p className={isDark ? "mt-4 text-sm leading-7 text-zinc-300" : "mt-4 text-sm leading-7 text-stone-700"}>{copy.body}</p>
          </div>
        </div>
      </section>

      <FooterSection />
    </main>
  );
}
