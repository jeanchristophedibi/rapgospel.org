"use client";

import { EventManagementShell } from "@/components/events/event-management-shell";
import { usePreferences } from "@/components/ui/preferences-provider";
import { type SessionUser } from "@/lib/auth-constants";

const ticketTypes = [
  { id: 1, name: "Standard", price: 18, sold: 212, capacity: 300, status: "on_sale" },
  { id: 2, name: "VIP", price: 45, sold: 28, capacity: 50, status: "on_sale" },
  { id: 3, name: "Early Bird", price: 12, sold: 50, capacity: 50, status: "sold_out" },
];

const recentSales = [
  { id: 1, buyer: "nathan.r", type: "Standard", qty: 2, amount: 36, date: "2026-01-14" },
  { id: 2, buyer: "grace.m", type: "VIP", qty: 1, amount: 45, date: "2026-01-13" },
  { id: 3, buyer: "paul.k", type: "Standard", qty: 3, amount: 54, date: "2026-01-12" },
];

export function EventTicketsPage({ slug, user }: { slug: string; user: SessionUser }) {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";

  const copy = locale === "fr"
    ? { title: "Billetterie", sub: "Gérez les types de billets, les prix et les ventes.", totalSold: "Billets vendus", totalRevenue: "Revenus", fillRate: "Taux de remplissage", types: "Types de billets", recentSales: "Ventes récentes", onSale: "En vente", soldOut: "Épuisé", buyer: "Acheteur", qty: "Qté", amount: "Montant" }
    : { title: "Tickets", sub: "Manage ticket types, prices, and sales.", totalSold: "Tickets sold", totalRevenue: "Revenue", fillRate: "Fill rate", types: "Ticket types", recentSales: "Recent sales", onSale: "On sale", soldOut: "Sold out", buyer: "Buyer", qty: "Qty", amount: "Amount" };

  const card = isDark ? "rounded-[1.75rem] border border-white/10 bg-zinc-950/85 p-6 md:p-8" : "rounded-[1.75rem] border border-stone-200 bg-white p-6 md:p-8";
  const innerCard = isDark ? "rounded-[1.25rem] border border-white/10 bg-black/35 p-4" : "rounded-[1.25rem] border border-stone-200 bg-stone-50 p-4";
  const subLabel = isDark ? "text-xs uppercase tracking-[0.18em] text-zinc-500" : "text-xs uppercase tracking-[0.18em] text-stone-400";
  const muted = isDark ? "text-zinc-400" : "text-stone-500";
  const mutedSm = isDark ? "text-zinc-500" : "text-stone-400";

  const totalSold = ticketTypes.reduce((a, t) => a + t.sold, 0);
  const totalCap = ticketTypes.reduce((a, t) => a + t.capacity, 0);
  const totalRevenue = ticketTypes.reduce((a, t) => a + t.sold * t.price, 0);

  return (
    <EventManagementShell slug={slug}>
      <div className="space-y-5">
        <div className={card}>
          <p className={subLabel}>Tickets</p>
          <h2 className="mt-2 text-2xl font-black tracking-tight">{copy.title}</h2>
          <p className={`mt-1 text-sm ${muted}`}>{copy.sub}</p>
        </div>

        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { label: copy.totalSold, value: `${totalSold}/${totalCap}` },
            { label: copy.totalRevenue, value: `€ ${totalRevenue.toLocaleString("en-US")}` },
            { label: copy.fillRate, value: `${Math.round((totalSold / totalCap) * 100)}%` },
          ].map((s) => (
            <div key={s.label} className={innerCard}>
              <p className={subLabel}>{s.label}</p>
              <p className="mt-3 text-3xl font-black tracking-tight">{s.value}</p>
            </div>
          ))}
        </div>

        {/* Ticket types */}
        <div className={card}>
          <p className={subLabel}>{copy.types}</p>
          <div className="mt-4 space-y-3">
            {ticketTypes.map((t) => (
              <div key={t.id} className={`rounded-2xl p-4 ${isDark ? "border border-white/8 bg-black/20" : "border border-stone-200 bg-stone-50"}`}>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm font-bold">{t.name}</p>
                    <p className={`text-xs ${mutedSm}`}>{t.sold}/{t.capacity} · € {t.price}</p>
                  </div>
                  <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${t.status === "sold_out" ? (isDark ? "border-red-500/25 bg-red-500/10 text-red-400" : "border-red-300 bg-red-50 text-red-600") : (isDark ? "border-white/15 bg-white/8 text-zinc-300" : "border-stone-300 bg-stone-100 text-stone-600")}`}>
                    {t.status === "sold_out" ? copy.soldOut : copy.onSale}
                  </span>
                </div>
                {/* Progress bar */}
                <div className={`mt-3 h-1.5 w-full overflow-hidden rounded-full ${isDark ? "bg-white/10" : "bg-stone-200"}`}>
                  <div className={`h-full rounded-full ${isDark ? "bg-white/50" : "bg-stone-400"}`} style={{ width: `${(t.sold / t.capacity) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent sales */}
        <div className={card}>
          <p className={subLabel}>{copy.recentSales}</p>
          <div className="mt-4 space-y-2.5">
            {recentSales.map((sale) => (
              <div key={sale.id} className={`flex flex-col gap-3 rounded-2xl p-3 sm:flex-row sm:items-center ${isDark ? "border border-white/8 bg-black/20" : "border border-stone-200 bg-stone-50"}`}>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">@{sale.buyer}</p>
                  <p className={`text-xs ${mutedSm}`}>{sale.type} · x{sale.qty} · {sale.date}</p>
                </div>
                <p className="text-sm font-bold sm:text-right">+€ {sale.amount}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </EventManagementShell>
  );
}
