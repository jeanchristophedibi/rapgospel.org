"use client";

import { useEffect, useMemo, useState } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { BackLink } from "@/components/ui/back-link";
import { usePreferences } from "@/components/ui/preferences-provider";
import { fetchCreatorSales, type CreatorSale } from "@/lib/api/dashboard-pages";
import { type SessionUser } from "@/lib/auth-constants";

const typeColors: Record<CreatorSale["type"], { dark: string; light: string }> = {
  track: { dark: "border-white/15 bg-white/8 text-zinc-300", light: "border-stone-300 bg-stone-100 text-stone-600" },
  ticket: { dark: "border-blue-500/25 bg-blue-500/10 text-blue-400", light: "border-blue-400 bg-blue-50 text-blue-700" },
  product: { dark: "border-emerald-500/25 bg-emerald-500/10 text-emerald-400", light: "border-emerald-400 bg-emerald-50 text-emerald-700" },
};

export function DashboardSalesPage({ user }: { user: SessionUser }) {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";
  const [sales, setSales] = useState<CreatorSale[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    setIsLoading(true);
    setErrorMessage(null);

    fetchCreatorSales()
      .then((items) => {
        if (!cancelled) {
          setSales(items);
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setSales([]);
          setErrorMessage(error instanceof Error ? error.message : "Unable to load sales.");
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const stats = useMemo(() => {
    const paidSales = sales.filter((sale) => sale.status === "paid");
    const pendingSales = sales.filter((sale) => sale.status === "pending");

    return {
      totalEarned: paidSales.reduce((sum, sale) => sum + Math.max(0, sale.amount - sale.fee), 0),
      thisMonth: paidSales
        .filter((sale) => {
          if (!sale.date) {
            return false;
          }

          const date = new Date(sale.date);
          const now = new Date();
          return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
        })
        .reduce((sum, sale) => sum + Math.max(0, sale.amount - sale.fee), 0),
      pending: pendingSales.reduce((sum, sale) => sum + sale.amount, 0),
      transactions: sales.length,
    };
  }, [sales]);

  const numberLocale = locale === "fr" ? "fr-FR" : "en-US";
  const money = (value: number, currency: string) =>
    new Intl.NumberFormat(numberLocale, { style: "currency", currency }).format(value);
  const primaryCurrency = sales[0]?.currency ?? "EUR";

  const copy = locale === "fr"
    ? {
        back: "Tableau de bord",
        label: "Finances",
        title: "Ventes & revenus",
        sub: "Les ventes sont maintenant chargees depuis l'endpoint backend dedie.",
        totalEarned: "Total encaisse",
        thisMonth: "Ce mois",
        pending: "En attente",
        transactions: "Transactions",
        recentTitle: "Transactions recentes",
        typeLabels: { track: "Titre", ticket: "Billet", product: "Produit" },
        statusLabels: { paid: "Paye", pending: "En attente", failed: "Echec" },
        noSales: "Aucune vente remontee par l'API pour le moment.",
        loading: "Chargement des ventes...",
      }
    : {
        back: "Dashboard",
        label: "Finances",
        title: "Sales & revenue",
        sub: "Sales are now loaded from the dedicated backend endpoint.",
        totalEarned: "Total earned",
        thisMonth: "This month",
        pending: "Pending",
        transactions: "Transactions",
        recentTitle: "Recent transactions",
        typeLabels: { track: "Track", ticket: "Ticket", product: "Product" },
        statusLabels: { paid: "Paid", pending: "Pending", failed: "Failed" },
        noSales: "No sale is currently returned by the API.",
        loading: "Loading sales...",
      };

  const card = isDark
    ? "rounded-[1.75rem] border border-white/10 bg-zinc-950/85 p-5 sm:p-6 md:p-8"
    : "rounded-[1.75rem] border border-stone-200 bg-white p-5 sm:p-6 md:p-8";
  const innerCard = isDark
    ? "rounded-[1.25rem] border border-white/10 bg-black/35 p-4"
    : "rounded-[1.25rem] border border-stone-200 bg-stone-50 p-4";
  const subLabel = isDark
    ? "text-xs uppercase tracking-[0.18em] text-zinc-500"
    : "text-xs uppercase tracking-[0.18em] text-stone-400";
  const muted = isDark ? "text-zinc-400" : "text-stone-500";
  const mutedSm = isDark ? "text-zinc-500" : "text-stone-400";

  return (
    <DashboardShell user={user}>
      <div className="space-y-6">
        <BackLink href="/dashboard" label={copy.back} isDark={isDark} />

        <div className={card}>
          <p className={`text-xs uppercase tracking-[0.2em] ${mutedSm}`}>{copy.label}</p>
          <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">{copy.title}</h1>
          <p className={`mt-2 text-sm ${muted}`}>{copy.sub}</p>
          <p className={`mt-3 text-xs ${mutedSm}`}>@{user.username} · {user.role}</p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          <div className={innerCard}>
            <p className={subLabel}>{copy.totalEarned}</p>
            <p className="mt-3 text-3xl font-black tracking-tight">{money(stats.totalEarned, primaryCurrency)}</p>
          </div>
          <div className={innerCard}>
            <p className={subLabel}>{copy.thisMonth}</p>
            <p className="mt-3 text-3xl font-black tracking-tight">{money(stats.thisMonth, primaryCurrency)}</p>
          </div>
          <div className={innerCard}>
            <p className={subLabel}>{copy.pending}</p>
            <p className="mt-3 text-3xl font-black tracking-tight">{money(stats.pending, primaryCurrency)}</p>
          </div>
          <div className={innerCard}>
            <p className={subLabel}>{copy.transactions}</p>
            <p className="mt-3 text-3xl font-black tracking-tight">{stats.transactions}</p>
          </div>
        </div>

        <div className={card}>
          <p className={subLabel}>{copy.recentTitle}</p>
          <div className="mt-6 space-y-3">
            {errorMessage ? (
              <p className="text-sm text-rose-500">{errorMessage}</p>
            ) : isLoading ? (
              <p className={`text-sm ${muted}`}>{copy.loading}</p>
            ) : sales.length === 0 ? (
              <p className={`text-sm ${muted}`}>{copy.noSales}</p>
            ) : (
              sales.map((sale) => {
                const typeColor = typeColors[sale.type];

                return (
                  <div
                    key={sale.id}
                    className={isDark ? "rounded-2xl border border-white/10 bg-black/35 p-4" : "rounded-2xl border border-stone-200 bg-stone-50 p-4"}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{sale.description}</p>
                        <p className={`truncate text-xs ${mutedSm}`}>{sale.date ? new Date(sale.date).toLocaleDateString(numberLocale) : "-"}</p>
                      </div>
                      <p className="text-sm font-bold">{money(sale.amount, sale.currency)}</p>
                    </div>

                    <div className="mt-4 grid grid-cols-3 gap-3">
                      <div>
                        <p className={`text-[11px] uppercase tracking-[0.18em] ${mutedSm}`}>Type</p>
                        <span className={`mt-1 inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${isDark ? typeColor.dark : typeColor.light}`}>
                          {copy.typeLabels[sale.type]}
                        </span>
                      </div>
                      <div>
                        <p className={`text-[11px] uppercase tracking-[0.18em] ${mutedSm}`}>Fee</p>
                        <p className="mt-1 text-sm font-semibold">{money(sale.fee, sale.currency)}</p>
                      </div>
                      <div>
                        <p className={`text-[11px] uppercase tracking-[0.18em] ${mutedSm}`}>Status</p>
                        <p className="mt-1 text-sm font-semibold">{copy.statusLabels[sale.status]}</p>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
