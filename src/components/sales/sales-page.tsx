"use client";

import Link from "next/link";
import { usePreferences } from "@/components/ui/preferences-provider";
import { NavbarSection } from "@/components/sections/navbar-section";
import { FooterSection } from "@/components/sections/footer-section";
import { type SessionUser } from "@/lib/auth-constants";

export type SaleItem = {
  id: string;
  product: string;
  buyer: string;
  type: "music" | "ticket" | "product" | "service";
  date: string;
  amount: number;
  fee: number;
  status: "paid" | "pending" | "refunded";
};

export const sales: SaleItem[] = [];

const BAR_MONTHS = [
  { month: "Oct", revenue: 180 },
  { month: "Nov", revenue: 320 },
  { month: "Dec", revenue: 410 },
  { month: "Jan", revenue: 290 },
  { month: "Feb", revenue: 540 },
  { month: "Mar", revenue: 282 },
];
const maxRev = Math.max(...BAR_MONTHS.map((m) => m.revenue));

const statusColors = {
  paid: { dark: "border-white/15 bg-white/8 text-zinc-300", light: "border-stone-300 bg-stone-100 text-stone-600" },
  pending: { dark: "border-yellow-500/25 bg-yellow-500/10 text-yellow-400", light: "border-yellow-400 bg-yellow-50 text-yellow-700" },
  refunded: { dark: "border-blue-500/25 bg-blue-500/10 text-blue-400", light: "border-blue-400 bg-blue-50 text-blue-700" },
};

export function SalesPage({ user }: { user: SessionUser }) {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";

  const copy = locale === "fr"
    ? {
        title: "Mes ventes", sub: "Revenus et transactions de votre boutique.",
        revenue: "Revenus nets", sales: "Ventes", pending: "En attente",
        chartTitle: "Revenus mensuels", transactionsTitle: "Transactions récentes",
        product: "Produit", buyer: "Acheteur", amount: "Montant", net: "Net", status: "Statut",
        statusPaid: "Payé", statusPending: "En attente", statusRefunded: "Remboursé",
      }
    : {
        title: "My sales", sub: "Revenue and transactions from your store.",
        revenue: "Net revenue", sales: "Sales", pending: "Pending",
        chartTitle: "Monthly revenue", transactionsTitle: "Recent transactions",
        product: "Product", buyer: "Buyer", amount: "Amount", net: "Net", status: "Status",
        statusPaid: "Paid", statusPending: "Pending", statusRefunded: "Refunded",
      };

  const paidSales = sales.filter((s) => s.status === "paid");
  const netRevenue = paidSales.reduce((sum, s) => sum + (s.amount - s.fee), 0);
  const pendingAmount = sales.filter((s) => s.status === "pending").reduce((sum, s) => sum + s.amount, 0);

  const bg = isDark ? "bg-zinc-950 text-white" : "bg-stone-50 text-stone-950";
  const card = isDark ? "rounded-[1.75rem] border border-white/10 bg-zinc-950/85 p-6" : "rounded-[1.75rem] border border-stone-200 bg-white p-6";
  const innerCard = isDark ? "rounded-[1.25rem] border border-white/10 bg-black/35 p-4" : "rounded-[1.25rem] border border-stone-200 bg-stone-50 p-4";
  const subLabel = isDark ? "text-xs uppercase tracking-[0.18em] text-zinc-500" : "text-xs uppercase tracking-[0.18em] text-stone-400";
  const muted = isDark ? "text-zinc-400" : "text-stone-500";
  const mutedSm = isDark ? "text-zinc-500" : "text-stone-400";
  const barBg = isDark ? "bg-white/15" : "bg-stone-200";
  const barFill = isDark ? "bg-white" : "bg-stone-900";
  const row = isDark ? "flex items-center gap-3 rounded-2xl border border-white/8 bg-black/20 p-4 transition hover:opacity-80" : "flex items-center gap-3 rounded-2xl border border-stone-200 bg-stone-50 p-4 transition hover:opacity-80";

  const statusLabelMap = { paid: copy.statusPaid, pending: copy.statusPending, refunded: copy.statusRefunded };

  return (
    <div className={`min-h-screen ${bg}`}>
      <NavbarSection />
      <div className="mx-auto max-w-5xl px-4 py-12">
        <div className={`mb-6 ${card}`}>
          <p className={`${subLabel}`}>Sales</p>
          <h1 className="mt-2 text-2xl font-black tracking-tight">{copy.title}</h1>
          <p className={`mt-1 text-sm ${muted}`}>{copy.sub}</p>
        </div>

        {/* Stats */}
        <div className="mb-5 grid gap-4 sm:grid-cols-3">
          {[
            { label: copy.revenue, value: `${netRevenue.toFixed(0)} €` },
            { label: copy.sales, value: paidSales.length },
            { label: copy.pending, value: `${pendingAmount} €` },
          ].map((s) => (
            <div key={s.label} className={innerCard}>
              <p className={subLabel}>{s.label}</p>
              <p className="mt-2 text-3xl font-black tracking-tight">{s.value}</p>
            </div>
          ))}
        </div>

        {/* Bar chart */}
        <div className={`mb-5 ${card}`}>
          <p className={`mb-5 ${subLabel}`}>{copy.chartTitle}</p>
          <div className="flex items-end gap-2 h-24">
            {BAR_MONTHS.map((m) => (
              <div key={m.month} className="flex flex-1 flex-col items-center gap-1">
                <div className={`w-full rounded-t-lg ${barBg}`} style={{ height: "100%" }}>
                  <div className={`w-full rounded-t-lg ${barFill} transition-all`} style={{ height: `${(m.revenue / maxRev) * 100}%`, minHeight: "4px" }} />
                </div>
                <p className={`text-[10px] ${mutedSm}`}>{m.month}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Transactions */}
        <div className={card}>
          <p className={`mb-4 text-sm font-black uppercase tracking-[0.15em]`}>{copy.transactionsTitle}</p>
          <div className="space-y-2.5">
            {sales.map((sale) => {
              const sc = statusColors[sale.status];
              return (
                <Link key={sale.id} href={`/sales/${sale.id}`} className={row}>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{sale.product}</p>
                    <p className={`text-xs ${mutedSm}`}>@{sale.buyer} · {sale.date}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className="text-sm font-black">{sale.amount} €</span>
                    <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${isDark ? sc.dark : sc.light}`}>
                      {statusLabelMap[sale.status]}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
      <FooterSection />
    </div>
  );
}
