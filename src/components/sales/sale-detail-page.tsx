"use client";

import Link from "next/link";
import { usePreferences } from "@/components/ui/preferences-provider";
import { BackLink } from "@/components/ui/back-link";
import { NavbarSection } from "@/components/sections/navbar-section";
import { FooterSection } from "@/components/sections/footer-section";
import { sales } from "@/components/sales/sales-page";
import { type SessionUser } from "@/lib/auth-constants";

export function SaleDetailPage({ id, user }: { id: string; user: SessionUser }) {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";
  const sale = sales.find((s) => s.id === id) ?? sales[0];

  const copy = locale === "fr"
    ? {
        back: "Mes ventes", title: "Détail de la vente", ref: "Référence", date: "Date",
        product: "Produit", buyer: "Acheteur", type: "Type", grossAmount: "Montant brut",
        fee: "Commission plateforme", netAmount: "Montant net", status: "Statut",
        contactBuyer: "Contacter l'acheteur", downloadInvoice: "Télécharger la facture",
        issueRefund: "Rembourser",
      }
    : {
        back: "My sales", title: "Sale detail", ref: "Reference", date: "Date",
        product: "Product", buyer: "Buyer", type: "Type", grossAmount: "Gross amount",
        fee: "Platform fee", netAmount: "Net amount", status: "Status",
        contactBuyer: "Contact buyer", downloadInvoice: "Download invoice",
        issueRefund: "Issue refund",
      };

  const bg = isDark ? "bg-zinc-950 text-white" : "bg-stone-50 text-stone-950";
  const card = isDark ? "rounded-[1.75rem] border border-white/10 bg-zinc-950/85 p-6" : "rounded-[1.75rem] border border-stone-200 bg-white p-6";
  const muted = isDark ? "text-zinc-400" : "text-stone-500";
  const mutedSm = isDark ? "text-zinc-500" : "text-stone-400";
  const row = isDark ? "flex justify-between border-b border-white/8 py-3 text-sm last:border-0" : "flex justify-between border-b border-stone-200 py-3 text-sm last:border-0";
  const btnOutline = isDark ? "rounded-xl border border-white/15 px-5 py-2.5 text-sm font-semibold text-zinc-300 transition hover:border-white/30" : "rounded-xl border border-stone-300 px-5 py-2.5 text-sm font-semibold text-stone-700 transition hover:border-stone-500";

  return (
    <div className={`min-h-screen ${bg}`}>
      <NavbarSection />
      <div className="mx-auto max-w-2xl px-4 py-12">
        <BackLink href="/sales" label={copy.back} isDark={isDark} className="mb-6" />

        <div className={`${card} mb-5`}>
          <p className={`text-xs uppercase tracking-[0.18em] ${mutedSm}`}>Sales</p>
          <h1 className="mt-2 text-xl font-black tracking-tight">{copy.title}</h1>
        </div>

        <div className={card}>
          <div className={row}><span className={muted}>{copy.ref}</span><span className="font-mono font-semibold">{sale.id.toUpperCase()}</span></div>
          <div className={row}><span className={muted}>{copy.date}</span><span className="font-semibold">{sale.date}</span></div>
          <div className={row}><span className={muted}>{copy.product}</span><span className="font-semibold">{sale.product}</span></div>
          <div className={row}><span className={muted}>{copy.buyer}</span><span className="font-semibold">@{sale.buyer}</span></div>
          <div className={row}><span className={muted}>{copy.type}</span><span className="font-semibold capitalize">{sale.type}</span></div>
          <div className={row}><span className={muted}>{copy.grossAmount}</span><span className="font-semibold">{sale.amount} €</span></div>
          <div className={row}><span className={muted}>{copy.fee} (10%)</span><span className={`font-semibold ${isDark ? "text-zinc-400" : "text-stone-500"}`}>-{sale.fee} €</span></div>
          <div className={row}><span className="font-black">{copy.netAmount}</span><span className="font-black text-lg">{(sale.amount - sale.fee).toFixed(2)} €</span></div>
          <div className={`${row} !border-0`}><span className={muted}>{copy.status}</span><span className="font-semibold capitalize">{sale.status}</span></div>

          <div className="flex flex-wrap gap-3 pt-4 border-t border-white/8">
            <button className={btnOutline}>{copy.contactBuyer}</button>
            <button className={btnOutline}>{copy.downloadInvoice}</button>
            {sale.status === "paid" && (
              <button className={`rounded-xl border px-5 py-2.5 text-sm font-semibold transition ${isDark ? "border-red-500/30 text-red-400 hover:bg-red-500/10" : "border-red-300 text-red-600 hover:bg-red-100"}`}>{copy.issueRefund}</button>
            )}
          </div>
        </div>
      </div>
      <FooterSection />
    </div>
  );
}
