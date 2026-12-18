"use client";

import Link from "next/link";
import { usePreferences } from "@/components/ui/preferences-provider";
import { NavbarSection } from "@/components/sections/navbar-section";
import { FooterSection } from "@/components/sections/footer-section";

export function CheckoutFailurePage() {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";

  const copy = locale === "fr"
    ? {
        title: "Paiement échoué", sub: "Votre paiement n'a pas pu être traité. Aucun montant n'a été débité.",
        reasons: "Causes possibles",
        reasonList: ["Fonds insuffisants", "Carte refusée par votre banque", "Délai de paiement dépassé", "Informations invalides"],
        retry: "Réessayer le paiement", backCart: "Retour au panier", backStore: "Retour à la boutique",
        support: "Besoin d'aide ?", supportSub: "Contactez notre support si le problème persiste.",
        contactBtn: "Contacter le support",
      }
    : {
        title: "Payment failed", sub: "Your payment could not be processed. No amount was charged.",
        reasons: "Possible reasons",
        reasonList: ["Insufficient funds", "Card declined by your bank", "Payment session timed out", "Invalid card information"],
        retry: "Try again", backCart: "Back to cart", backStore: "Back to store",
        support: "Need help?", supportSub: "Contact our support team if the issue persists.",
        contactBtn: "Contact support",
      };

  const bg = isDark ? "bg-zinc-950 text-white" : "bg-stone-50 text-stone-950";
  const card = isDark ? "rounded-[1.75rem] border border-white/10 bg-zinc-950/85 p-8" : "rounded-[1.75rem] border border-stone-200 bg-white p-8";
  const muted = isDark ? "text-zinc-400" : "text-stone-500";
  const mutedSm = isDark ? "text-zinc-500" : "text-stone-400";
  const btn = isDark ? "rounded-xl bg-white px-6 py-3 text-sm font-semibold text-black transition hover:bg-zinc-200" : "rounded-xl bg-stone-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-stone-800";
  const btnOutline = isDark ? "rounded-xl border border-white/15 px-6 py-3 text-sm font-semibold text-zinc-300 transition hover:border-white/30" : "rounded-xl border border-stone-300 px-6 py-3 text-sm font-semibold text-stone-700 transition hover:border-stone-500";

  return (
    <div className={`min-h-screen ${bg}`}>
      <NavbarSection />
      <div className="mx-auto max-w-2xl px-4 py-16">
        <div className={`${card} text-center`}>
          <div className={`mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl ${isDark ? "bg-red-500/10 border border-red-500/20" : "bg-red-50 border border-red-100"}`}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={`h-10 w-10 ${isDark ? "text-red-400" : "text-red-500"}`}>
              <path d="M18 6 6 18M6 6l12 12" strokeLinecap="round" />
            </svg>
          </div>
          <h1 className="text-3xl font-black tracking-tight">{copy.title}</h1>
          <p className={`mt-3 text-sm leading-6 ${muted}`}>{copy.sub}</p>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/dashboard/cart" className={btn}>{copy.retry}</Link>
            <Link href="/dashboard/cart" className={btnOutline}>{copy.backCart}</Link>
          </div>
        </div>

        {/* Reasons */}
        <div className={`mt-6 ${card}`}>
          <p className="mb-4 text-sm font-black uppercase tracking-[0.15em]">{copy.reasons}</p>
          <ul className={`space-y-2 text-sm ${muted}`}>
            {copy.reasonList.map((r) => (
              <li key={r} className="flex items-center gap-2">
                <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${isDark ? "bg-zinc-500" : "bg-stone-400"}`} />
                {r}
              </li>
            ))}
          </ul>
        </div>

        {/* Support */}
        <div className={`mt-6 ${card} text-center`}>
          <p className="font-bold">{copy.support}</p>
          <p className={`mt-1 text-sm ${muted}`}>{copy.supportSub}</p>
          <Link href="/contact" className={`mt-4 inline-block ${btnOutline}`}>{copy.contactBtn}</Link>
        </div>
      </div>
      <FooterSection />
    </div>
  );
}
