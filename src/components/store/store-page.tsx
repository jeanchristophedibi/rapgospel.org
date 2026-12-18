"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { FooterSection } from "@/components/sections/footer-section";
import { NavbarSection } from "@/components/sections/navbar-section";
import { ConstructionPage } from "@/components/system/construction-page";
import { ImageWithFallback } from "@/components/ui/image-with-fallback";
import { usePreferences } from "@/components/ui/preferences-provider";
import { getPublicStoreApiBaseUrl, mapProductListItem, type ProductCategory, type ProductListItem } from "@/lib/api/store";
import { buildCurrencyUrl, formatMoney } from "@/lib/currency";
import { listenerFetch } from "@/lib/api-base-url";
import { isMaintenanceMessage, toUserFacingErrorMessage } from "@/lib/debug-mode";

function ArrowRightIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  );
}

export function StorePage() {
  const { locale, theme, currency } = usePreferences();
  const isDark = theme === "dark";
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get("category");
  const selectedCategory: ProductCategory = categoryParam === "music" || categoryParam === "gear" || categoryParam === "merch" || categoryParam === "service"
    ? categoryParam
    : "all";

  const [products, setProducts] = useState<ProductListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const apiBaseUrl = getPublicStoreApiBaseUrl();
  const configErrorMessage = !apiBaseUrl ? "Missing NEXT_PUBLIC_RAPGOSPEL_API_URL configuration." : null;

  const copy = locale === "fr"
    ? {
        label: "Marketplace musical",
        title: "Boutique",
        subtitle: "Musique, equipements, vetements et services proposes par la communaute RapGospel.",
        loading: "Chargement des produits...",
        empty: "Aucun produit disponible pour ce filtre.",
        by: "Par",
        inStock: "En stock",
        discover: "Voir le produit",
        filters: {
          all: "Tout",
          music: "Musique",
          gear: "Equipement",
          merch: "Vetements et goodies",
          service: "Service",
        },
      }
    : {
        label: "Music Marketplace",
        title: "Store",
        subtitle: "Music, gear, apparel and services offered by the RapGospel community.",
        loading: "Loading products...",
        empty: "No products available for this filter.",
        by: "By",
        inStock: "In stock",
        discover: "View product",
        filters: {
          all: "All",
          music: "Music",
          gear: "Gear",
          merch: "Apparel & goodies",
          service: "Service",
        },
      };

  useEffect(() => {
    if (!apiBaseUrl) {
      return;
    }

    const controller = new AbortController();
    const url = new URL(`${apiBaseUrl}/store/products`);
    if (selectedCategory !== "all") {
      url.searchParams.set("category", selectedCategory);
    }
    url.searchParams.set("currency", currency);

    queueMicrotask(() => {
      setIsLoading(true);
      setErrorMessage(null);
    });

    listenerFetch(url.toString(), {
      headers: { Accept: "application/json" },
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(`Unable to load products (${response.status}).`);
        }

        return response.json() as Promise<Record<string, unknown>>;
      })
      .then((payload) => {
        const rawItems = Array.isArray(payload.data)
          ? payload.data
          : Array.isArray(payload.products)
            ? payload.products
            : [];
        setProducts(rawItems.map(mapProductListItem));
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }

        setProducts([]);
        setErrorMessage(toUserFacingErrorMessage(error instanceof Error ? error.message : "Unable to reach products endpoint.", locale));
      })
      .finally(() => {
        setIsLoading(false);
      });

    return () => controller.abort();
  }, [apiBaseUrl, currency, selectedCategory, locale]);

  const categories = useMemo(() => (["all", "music", "gear", "merch", "service"] as ProductCategory[]), []);
  const blockingMessage = configErrorMessage ?? errorMessage;

  if (isMaintenanceMessage(blockingMessage, locale)) {
    return (
      <ConstructionPage
        title={locale === "fr" ? "Boutique en construction" : "Store under construction"}
        description={locale === "fr"
          ? "La boutique n'affiche pas encore de contenu exploitable. Le rendu public bascule sur l'etat site en construction tant que l'API n'est pas stable."
          : "The store does not return usable content yet. The public view falls back to the under construction state until the API is stable."}
        primaryHref="/"
        primaryLabel={locale === "fr" ? "Retour a l'accueil" : "Back home"}
        secondaryLabel={locale === "fr" ? "Recharger la page" : "Reload page"}
        onSecondaryClick={() => {
          window.location.reload();
        }}
      />
    );
  }

  return (
    <main className={isDark ? "min-h-screen bg-black text-white" : "min-h-screen bg-stone-100 text-stone-950"}>
      <NavbarSection />

      <section className="px-4 py-8 sm:px-8 md:py-16">
        <div className="mx-auto max-w-6xl">
          <div className="max-w-3xl">
            <div className={isDark ? "mb-4 inline-flex rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.24em] text-zinc-400" : "mb-4 inline-flex rounded-full border border-stone-300 bg-white px-4 py-2 text-xs uppercase tracking-[0.24em] text-stone-500"}>
              {copy.label}
            </div>
            <h1 className="text-3xl font-black tracking-tighter sm:text-5xl md:text-6xl">{copy.title}</h1>
            <p className={isDark ? "mt-4 max-w-2xl text-base text-zinc-400 md:text-lg" : "mt-4 max-w-2xl text-base text-stone-600 md:text-lg"}>
              {copy.subtitle}
            </p>
          </div>

          <div className="-mx-1 mt-8 flex gap-3 overflow-x-auto px-1 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
            {categories.map((category) => {
              const active = selectedCategory === category;
              const href = category === "all"
                ? buildCurrencyUrl("/store", currency)
                : buildCurrencyUrl(`/store?category=${category}`, currency);

              return (
                <Link
                  key={category}
                  href={href}
                  className={`shrink-0 ${active
                    ? "rounded-full bg-brand-600 px-5 py-3 text-sm font-semibold text-white"
                    : isDark
                      ? "rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm text-zinc-300 transition hover:border-white/20 hover:text-white"
                      : "rounded-full border border-stone-300 bg-white px-5 py-3 text-sm text-stone-700 transition hover:border-stone-500 hover:text-stone-950"}`}
                >
                  {copy.filters[category]}
                </Link>
              );
            })}
          </div>

          {blockingMessage ? (
            <div className={isDark ? "mt-8 rounded-3xl border border-red-500/20 bg-red-500/10 px-6 py-8 text-sm text-red-200" : "mt-8 rounded-3xl border border-red-300 bg-red-50 px-6 py-8 text-sm text-red-700"}>
              {blockingMessage}
            </div>
          ) : isLoading ? (
            <div className={isDark ? "mt-8 rounded-3xl border border-dashed border-white/10 px-6 py-16 text-center text-zinc-400" : "mt-8 rounded-3xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center text-stone-600"}>
              {copy.loading}
            </div>
          ) : products.length === 0 ? (
            <div className={isDark ? "mt-8 rounded-3xl border border-dashed border-white/10 px-6 py-16 text-center text-zinc-400" : "mt-8 rounded-3xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center text-stone-600"}>
              {copy.empty}
            </div>
          ) : (
            <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {products.map((product) => (
                <Link key={product.id} href={buildCurrencyUrl(`/store/${product.slug}`, currency)} className="group block">
                  <article className={isDark ? "overflow-hidden rounded-[1.75rem] border border-white/10 bg-zinc-950/85 transition-all duration-300 hover:-translate-y-1 hover:border-white/20" : "overflow-hidden rounded-[1.75rem] border border-stone-300 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-stone-500"}>
                    <div className="relative aspect-[4/3] overflow-hidden">
                      <ImageWithFallback src={product.cover_url.large} alt={product.title} width={960} height={720} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/15 to-transparent" />
                      <div className="absolute left-4 top-4 rounded-full border border-white/20 bg-black/50 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-white">
                        {product.category || product.type}
                      </div>
                      <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                        <h2 className="text-2xl font-black tracking-tight">{product.title}</h2>
                        <p className="mt-2 text-sm text-zinc-300">{product.artist_name}</p>
                      </div>
                    </div>

                    <div className="grid gap-4 p-5">
                      <p className={isDark ? "line-clamp-2 text-sm text-zinc-400" : "line-clamp-2 text-sm text-stone-600"}>{product.description}</p>
                      <div className="flex items-center justify-between">
                        <div>
                          {product.stock > 0 ? (
                            <>
                              <p className={isDark ? "text-xs uppercase tracking-[0.18em] text-zinc-500" : "text-xs uppercase tracking-[0.18em] text-stone-500"}>{copy.inStock}</p>
                              <p className="mt-1 text-sm font-semibold">{product.stock}</p>
                            </>
                          ) : null}
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-black">{product.price_label || (product.price > 0 ? formatMoney(product.price, product.currency, locale === "fr" ? "fr-FR" : "en-US") : (locale === "fr" ? "Prix bientôt" : "Price soon"))}</p>
                          <p className={isDark ? "text-xs text-zinc-400" : "text-xs text-stone-600"}>{copy.by} @{product.artist_slug}</p>
                        </div>
                      </div>
                      <div className={isDark ? "inline-flex items-center gap-2 text-sm font-semibold text-white" : "inline-flex items-center gap-2 text-sm font-semibold text-stone-950"}>
                        {copy.discover}
                        <ArrowRightIcon />
                      </div>
                    </div>
                  </article>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <FooterSection />
    </main>
  );
}
