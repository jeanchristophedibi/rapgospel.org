"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ImageWithFallback } from "@/components/ui/image-with-fallback";
import { usePreferences } from "@/components/ui/preferences-provider";
import { PurchasesShell } from "@/components/purchases/purchases-shell";
import { getBackendAuthToken } from "@/lib/auth-token";
import { getPublicPurchasesApiBaseUrl, mapPurchaseItem, type PurchaseItem } from "@/lib/api/purchases";
import { buildCurrencyUrl, formatMoney } from "@/lib/currency";
import { listenerFetch } from "@/lib/api-base-url";

const statusColors = {
  completed: { dark: "border-white/15 bg-white/8 text-zinc-300", light: "border-stone-300 bg-stone-100 text-stone-600" },
  pending: { dark: "border-yellow-500/25 bg-yellow-500/10 text-yellow-400", light: "border-yellow-400 bg-yellow-50 text-yellow-700" },
  refunded: { dark: "border-blue-500/25 bg-blue-500/10 text-blue-400", light: "border-blue-400 bg-blue-50 text-blue-700" },
  payment_pending: { dark: "border-emerald-500/25 bg-emerald-500/10 text-emerald-400", light: "border-emerald-400 bg-emerald-50 text-emerald-700" },
  pending_seller_confirmation: { dark: "border-amber-500/25 bg-amber-500/10 text-amber-400", light: "border-amber-400 bg-amber-50 text-amber-700" },
};

const statusLabel = {
  completed: { en: "Completed", fr: "Complété" },
  pending: { en: "Pending", fr: "En attente" },
  refunded: { en: "Refunded", fr: "Remboursé" },
  payment_pending: { en: "Payment pending", fr: "Paiement en attente" },
  pending_seller_confirmation: { en: "Seller confirmation", fr: "Confirmation vendeur" },
};
const typeLabel = { music: { en: "Music", fr: "Musique" }, ticket: { en: "Ticket", fr: "Billet" }, product: { en: "Product", fr: "Produit" } };

export function PurchaseRow({ p }: { p: PurchaseItem }) {
  const { theme, locale, currency } = usePreferences();
  const isDark = theme === "dark";
  const lang = locale === "fr" ? "fr" : "en";
  const mutedSm = isDark ? "text-zinc-500" : "text-stone-400";
  const item = isDark
    ? "grid gap-4 rounded-2xl border border-white/8 bg-black/20 p-4 transition hover:border-white/15 hover:bg-white/[0.03] sm:grid-cols-[minmax(0,1fr)_auto]"
    : "grid gap-4 rounded-2xl border border-stone-200 bg-stone-50 p-4 transition hover:border-stone-300 hover:bg-white sm:grid-cols-[minmax(0,1fr)_auto]";
  const sc = statusColors[p.status];
  const dateLocale = locale === "fr" ? "fr-FR" : "en-US";
  const formattedDate = p.date
    ? new Date(p.date).toLocaleDateString(dateLocale, { month: "short", day: "numeric", year: "numeric" })
    : "";

  return (
    <Link href={buildCurrencyUrl(`/dashboard/purchases/${p.id}`, currency)} className={item}>
      <div className="min-w-0">
        <div className="flex items-start gap-4">
          <ImageWithFallback src={p.image} alt={p.title} width={56} height={56} className="h-14 w-14 shrink-0 rounded-xl object-cover" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold sm:text-base">{p.title}</p>
            <p className={`text-xs ${mutedSm}`}>{p.artist}</p>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div>
            <p className={`text-[11px] uppercase tracking-[0.18em] ${mutedSm}`}>Type</p>
            <p className="mt-1 text-xs font-semibold">{typeLabel[p.type][lang]}</p>
          </div>
          <div>
            <p className={`text-[11px] uppercase tracking-[0.18em] ${mutedSm}`}>Date</p>
            <p className="mt-1 text-xs font-semibold">{formattedDate}</p>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <p className={`text-[11px] uppercase tracking-[0.18em] ${mutedSm}`}>{locale === "fr" ? "Statut" : "Status"}</p>
            <span className={`mt-1 inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${isDark ? sc.dark : sc.light}`}>
              {statusLabel[p.status][lang]}
            </span>
          </div>
        </div>
      </div>
      <div className="flex items-end justify-between gap-3 sm:min-w-[10rem] sm:flex-col sm:items-end">
        <span className="text-sm font-black sm:text-base">{p.amount_label || formatMoney(p.amount, p.currency, locale === "fr" ? "fr-FR" : "en-US")}</span>
        <span className={`inline-flex rounded-full border px-3 py-1 text-[10px] font-semibold uppercase tracking-wide ${isDark ? "border-white/10 bg-white/5 text-zinc-300" : "border-stone-300 bg-white text-stone-700"}`}>
          {locale === "fr" ? "Ouvrir" : "Open"}
        </span>
      </div>
    </Link>
  );
}

export function PurchasesPage({ filter, embedded = false }: { filter?: "music" | "ticket" | "product"; embedded?: boolean }) {
  const { theme, locale, currency } = usePreferences();
  const isDark = theme === "dark";
  const [items, setItems] = useState<PurchaseItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const total = items.reduce((s, p) => s + (p.status !== "refunded" ? p.amount : 0), 0);

  const card = isDark ? "rounded-[1.75rem] border border-white/10 bg-zinc-950/85 p-5 sm:p-6" : "rounded-[1.75rem] border border-stone-200 bg-white p-5 sm:p-6";
  const innerCard = isDark ? "rounded-[1.25rem] border border-white/10 bg-black/35 p-4" : "rounded-[1.25rem] border border-stone-200 bg-stone-50 p-4";
  const subLabel = isDark ? "text-xs uppercase tracking-[0.18em] text-zinc-500" : "text-xs uppercase tracking-[0.18em] text-stone-400";
  const muted = isDark ? "text-zinc-400" : "text-stone-500";
  const copy = locale === "fr"
    ? { orders: "Commandes", spent: "Depenses", empty: "Aucun achat dans cette categorie.", loading: "Chargement des achats...", authRequired: "Vous devez etre connecte pour voir vos achats." }
    : { orders: "Orders", spent: "Spent", empty: "No purchases in this category.", loading: "Loading purchases...", authRequired: "You need to be signed in to view your purchases." };

  useEffect(() => {
    const apiBaseUrl = getPublicPurchasesApiBaseUrl();
    const token = getBackendAuthToken();

    if (!apiBaseUrl) {
      setErrorMessage("Missing NEXT_PUBLIC_RAPGOSPEL_API_URL configuration.");
      setIsLoading(false);
      return;
    }

    if (!token) {
      setErrorMessage(copy.authRequired);
      setIsLoading(false);
      return;
    }

    const controller = new AbortController();
    const url = new URL(`${apiBaseUrl}/purchases`);
    if (filter) {
      url.searchParams.set("type", filter);
    }

    setIsLoading(true);
    setErrorMessage(null);

    listenerFetch(buildCurrencyUrl(url.toString(), currency), {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(response.status === 401 ? copy.authRequired : `Unable to load purchases (${response.status}).`);
        }

        return response.json() as Promise<Record<string, unknown>>;
      })
      .then((payload) => {
        const rawItems = Array.isArray(payload.data)
          ? payload.data
          : Array.isArray(payload.purchases)
            ? payload.purchases
            : Array.isArray(payload.items)
              ? payload.items
              : [];
        setItems(rawItems.map(mapPurchaseItem));
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }

        setItems([]);
        setErrorMessage(error instanceof Error ? error.message : "Unable to reach purchases endpoint.");
      })
      .finally(() => {
        setIsLoading(false);
      });

    return () => controller.abort();
  }, [copy.authRequired, currency, filter]);

  return (
    <PurchasesShell embedded={embedded}>
      <div className="space-y-5">
        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className={innerCard}>
            <p className={subLabel}>{copy.orders}</p>
            <p className="mt-2 text-3xl font-black">{items.length}</p>
          </div>
          <div className={innerCard}>
            <p className={subLabel}>{copy.spent}</p>
            <p className="mt-2 text-3xl font-black">{formatMoney(total, items[0]?.currency ?? currency, locale === "fr" ? "fr-FR" : "en-US")}</p>
          </div>
        </div>

        {/* List */}
        <div className={card}>
          {errorMessage ? (
            <p className={`text-sm ${muted}`}>{errorMessage}</p>
          ) : isLoading ? (
            <p className={`text-sm ${muted}`}>{copy.loading}</p>
          ) : items.length === 0 ? (
            <p className={`text-sm ${muted}`}>{copy.empty}</p>
          ) : (
            <div className="space-y-2.5">
              {items.map((p) => <PurchaseRow key={p.id} p={p} />)}
            </div>
          )}
        </div>
      </div>
    </PurchasesShell>
  );
}
