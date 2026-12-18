"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { BackLink } from "@/components/ui/back-link";
import { usePreferences } from "@/components/ui/preferences-provider";
import { fetchManagedProducts } from "@/lib/api/dashboard-pages";
import type { ProductListItem } from "@/lib/api/store";
import { type SessionUser } from "@/lib/auth-constants";

export function DashboardStorePage({ user }: { user: SessionUser }) {
  const { theme, locale, currency } = usePreferences();
  const isDark = theme === "dark";
  const [items, setItems] = useState<ProductListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    setIsLoading(true);
    setErrorMessage(null);

    fetchManagedProducts(currency)
      .then((products) => {
        if (!cancelled) {
          setItems(products.filter((item) => item.artist_slug.toLowerCase() === user.username.toLowerCase()));
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setItems([]);
          setErrorMessage(error instanceof Error ? error.message : "Unable to load products.");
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
  }, [currency, user.username]);

  const stats = useMemo(() => ({
    total: items.length,
    music: items.filter((item) => item.type === "music").length,
    merch: items.filter((item) => item.type === "merch").length,
    services: items.filter((item) => item.type === "service").length,
  }), [items]);

  const copy = locale === "fr"
    ? {
        back: "Tableau de bord",
        label: "Boutique",
        title: "Mes produits",
        sub: "Les produits sont charges depuis le backend public puis filtres sur votre slug artiste.",
        create: "Ajouter un produit",
        empty: "Aucun produit ne remonte depuis l'API pour ce profil.",
        loading: "Chargement des produits...",
        categories: {
          music: "Music",
          merch: "Vêtements et goodies",
          service: "Service",
        },
        stock: "Stock",
        price: "Prix",
        edit: "Modifier",
      }
    : {
        back: "Dashboard",
        label: "Store",
        title: "My products",
        sub: "Products are loaded from the public backend and filtered on your artist slug.",
        create: "Add product",
        empty: "No product is currently returned by the API for this profile.",
        loading: "Loading products...",
        categories: {
          music: "Music",
          merch: "Apparel & goodies",
          service: "Service",
        },
        stock: "Stock",
        price: "Price",
        edit: "Edit",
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
          <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-start sm:justify-between">
            <div>
              <p className={`text-xs uppercase tracking-[0.2em] ${mutedSm}`}>{copy.label}</p>
              <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">{copy.title}</h1>
              <p className={`mt-2 text-sm ${muted}`}>{copy.sub}</p>
              <p className={`mt-3 text-xs ${mutedSm}`}>@{user.username} · {user.role}</p>
            </div>
            <Link
              href="/dashboard/shop/store/new"
              className={isDark
                ? "shrink-0 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-black transition hover:bg-zinc-200"
                : "shrink-0 rounded-xl bg-stone-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-stone-800"}
            >
              {copy.create}
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          <div className={innerCard}>
            <p className={subLabel}>{copy.title}</p>
            <p className="mt-3 text-3xl font-black tracking-tight">{stats.total}</p>
          </div>
          <div className={innerCard}>
            <p className={subLabel}>{copy.categories.music}</p>
            <p className="mt-3 text-3xl font-black tracking-tight">{stats.music}</p>
          </div>
          <div className={innerCard}>
            <p className={subLabel}>{copy.categories.merch}</p>
            <p className="mt-3 text-3xl font-black tracking-tight">{stats.merch}</p>
          </div>
          <div className={innerCard}>
            <p className={subLabel}>{copy.categories.service}</p>
            <p className="mt-3 text-3xl font-black tracking-tight">{stats.services}</p>
          </div>
        </div>

        <div className={card}>
          <p className={subLabel}>{copy.title}</p>
          <div className="space-y-3">
            {errorMessage ? (
              <p className="text-sm text-rose-500">{errorMessage}</p>
            ) : isLoading ? (
              <p className={`py-4 text-sm ${muted}`}>{copy.loading}</p>
            ) : items.length === 0 ? (
              <p className={`py-8 text-center text-sm ${muted}`}>{copy.empty}</p>
            ) : (
              items.map((item) => (
                <div
                  key={item.id}
                  className={isDark
                    ? "rounded-2xl border border-white/10 bg-black/35 p-4"
                    : "rounded-2xl border border-stone-200 bg-stone-50 p-4"}
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{item.title}</p>
                    <p className={`mt-0.5 text-xs ${mutedSm}`}>{item.category || item.type}</p>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    <div>
                      <p className={`text-[11px] uppercase tracking-[0.18em] ${mutedSm}`}>{copy.price}</p>
                      <p className="mt-1 text-sm font-semibold">{item.price_label || `${item.price} ${item.currency}`}</p>
                    </div>
                    <div>
                      <p className={`text-[11px] uppercase tracking-[0.18em] ${mutedSm}`}>{copy.stock}</p>
                      <p className="mt-1 text-sm font-semibold">{item.stock}</p>
                    </div>
                    <div className="flex items-end sm:justify-end">
                      <Link
                        href={`/store/${item.slug}/edit`}
                        className={`text-xs font-semibold transition ${isDark ? "text-zinc-400 hover:text-white" : "text-stone-500 hover:text-stone-950"}`}
                      >
                        {copy.edit}
                      </Link>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
