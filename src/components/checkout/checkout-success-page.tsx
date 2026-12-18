"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { usePreferences } from "@/components/ui/preferences-provider";
import { NavbarSection } from "@/components/sections/navbar-section";
import { FooterSection } from "@/components/sections/footer-section";

export function CheckoutSuccessPage() {
  const searchParams = useSearchParams();
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";
  const orderId = searchParams.get("order_id") ?? "RG-20260307-4821";

  const copy = locale === "fr"
    ? {
        title: "Commande confirmée !", sub: "Merci pour votre achat. Vous recevrez un email de confirmation avec les détails de votre commande.",
        orderId: "Réf. commande", downloadLabel: "Télécharger les fichiers numériques",
        trackOrder: "Suivre ma commande", backStore: "Retour à la boutique", backHome: "Accueil",
        whatNext: "Que se passe-t-il ensuite ?",
        steps: [
          { label: "Email de confirmation", desc: "Un récapitulatif vous a été envoyé." },
          { label: "Traitement", desc: "Votre commande est en cours de préparation." },
          { label: "Livraison / accès", desc: "Articles physiques livrés en 3-5 jours ouvrés. Accès numérique immédiat." },
        ],
      }
    : {
        title: "Order confirmed!", sub: "Thank you for your purchase. You will receive a confirmation email with your order details.",
        orderId: "Order ref.", downloadLabel: "Download digital files",
        trackOrder: "Track my order", backStore: "Back to store", backHome: "Home",
        whatNext: "What happens next?",
        steps: [
          { label: "Confirmation email", desc: "A summary has been sent to you." },
          { label: "Processing", desc: "Your order is being prepared." },
          { label: "Delivery / access", desc: "Physical items shipped in 3-5 business days. Digital access is immediate." },
        ],
      };

  const bg = isDark ? "bg-zinc-950 text-white" : "bg-stone-50 text-stone-950";
  const card = isDark ? "rounded-[1.75rem] border border-white/10 bg-zinc-950/85 p-8" : "rounded-[1.75rem] border border-stone-200 bg-white p-8";
  const muted = isDark ? "text-zinc-400" : "text-stone-500";
  const mutedSm = isDark ? "text-zinc-500" : "text-stone-400";
  const innerCard = isDark ? "rounded-2xl border border-white/8 bg-black/20 p-4" : "rounded-2xl border border-stone-200 bg-stone-50 p-4";
  const btn = isDark ? "rounded-xl bg-white px-6 py-3 text-sm font-semibold text-black transition hover:bg-zinc-200" : "rounded-xl bg-stone-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-stone-800";
  const btnOutline = isDark ? "rounded-xl border border-white/15 px-6 py-3 text-sm font-semibold text-zinc-300 transition hover:border-white/30" : "rounded-xl border border-stone-300 px-6 py-3 text-sm font-semibold text-stone-700 transition hover:border-stone-500";

  return (
    <div className={`min-h-screen ${bg}`}>
      <NavbarSection />
      <div className="mx-auto max-w-2xl px-4 py-16">
        <div className={`${card} text-center`}>
          <div className={`mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl ${isDark ? "bg-white/10" : "bg-stone-100"}`}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-10 w-10">
              <path d="M20 6 9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <h1 className="text-3xl font-black tracking-tight">{copy.title}</h1>
          <p className={`mt-3 text-sm leading-6 ${muted}`}>{copy.sub}</p>
          <p className={`mt-3 text-xs ${mutedSm}`}>{copy.orderId}: <span className="font-mono font-bold">{orderId}</span></p>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/dashboard/purchases" className={btn}>{copy.trackOrder}</Link>
            <Link href="/store" className={btnOutline}>{copy.backStore}</Link>
          </div>
        </div>

        {/* Steps */}
        <div className={`mt-6 ${card}`}>
          <p className="mb-4 text-sm font-black uppercase tracking-[0.15em]">{copy.whatNext}</p>
          <div className="space-y-3">
            {copy.steps.map((step, i) => (
              <div key={i} className={`${innerCard} flex gap-4`}>
                <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-black ${isDark ? "bg-white/15" : "bg-stone-200 text-stone-800"}`}>{i + 1}</div>
                <div>
                  <p className="text-sm font-semibold">{step.label}</p>
                  <p className={`text-xs ${muted}`}>{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <FooterSection />
    </div>
  );
}
