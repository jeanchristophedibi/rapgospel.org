"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FooterSection } from "@/components/sections/footer-section";
import { NavbarSection } from "@/components/sections/navbar-section";
import { ConstructionPage } from "@/components/system/construction-page";
import { ImageWithFallback } from "@/components/ui/image-with-fallback";
import { usePreferences } from "@/components/ui/preferences-provider";
import { ShareButton } from "@/components/ui/share-button";
import { getBackendAuthToken } from "@/lib/auth-token";
import { getPublicCartApiBaseUrl } from "@/lib/api/cart";
import { getPublicStoreApiBaseUrl, mapProductDetail, type ProductDetailItem } from "@/lib/api/store";
import { buildCurrencyUrl, formatMoney } from "@/lib/currency";
import { listenerFetch } from "@/lib/api-base-url";
import { isMaintenanceMessage, toUserFacingErrorMessage } from "@/lib/debug-mode";

function ChevronLeftIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}

function CartIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
      <line x1="3" y1="6" x2="21" y2="6" />
      <path d="M16 10a4 4 0 0 1-8 0" />
    </svg>
  );
}

export function StoreDetailPage({ slug }: { slug: string }) {
  const { locale, theme, currency } = usePreferences();
  const isDark = theme === "dark";
  const [product, setProduct] = useState<ProductDetailItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [activeImage, setActiveImage] = useState(0);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [cartMessage, setCartMessage] = useState<string | null>(null);

  const copy = locale === "fr"
    ? {
        back: "Retour a la boutique",
        by: "Par",
        stock: "Stock",
        category: "Categorie",
        description: "Description",
        related: "Produits lies",
        buy: "Acheter",
        share: "Partager",
        loading: "Chargement du produit...",
        failed: "Impossible de charger ce produit.",
        noRelated: "Aucun produit lie.",
        addedToCart: "Produit ajoute au panier.",
        cartAuthRequired: "Vous devez etre connecte pour ajouter ce produit au panier.",
      }
    : {
        back: "Back to store",
        by: "By",
        stock: "Stock",
        category: "Category",
        description: "Description",
        related: "Related products",
        buy: "Buy now",
        share: "Share",
        loading: "Loading product...",
        failed: "Unable to load this product.",
        noRelated: "No related products.",
        addedToCart: "Product added to cart.",
        cartAuthRequired: "You need to be signed in to add this product to cart.",
      };

  useEffect(() => {
    const apiBaseUrl = getPublicStoreApiBaseUrl();

    if (!apiBaseUrl) {
      setErrorMessage("Missing NEXT_PUBLIC_RAPGOSPEL_API_URL configuration.");
      setIsLoading(false);
      return;
    }

    const controller = new AbortController();
    setIsLoading(true);
    setErrorMessage(null);

    listenerFetch(buildCurrencyUrl(`${apiBaseUrl}/store/products/${slug}`, currency), {
      headers: { Accept: "application/json" },
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(response.status === 404 ? "Product not found." : `Unable to load product (${response.status}).`);
        }

        return response.json() as Promise<Record<string, unknown>>;
      })
      .then((payload) => {
        setProduct(mapProductDetail(payload));
        setActiveImage(0);
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }

        setProduct(null);
        setErrorMessage(toUserFacingErrorMessage(error instanceof Error ? error.message : copy.failed, locale));
      })
      .finally(() => {
        setIsLoading(false);
      });

    return () => controller.abort();
  }, [currency, slug, copy.failed]);

  if (isMaintenanceMessage(errorMessage, locale)) {
    return (
      <ConstructionPage
        title={locale === "fr" ? "Produit en construction" : "Product under construction"}
        description={locale === "fr"
          ? "Cette fiche produit n'est pas encore servie correctement par l'API. Elle utilise donc le meme rendu site en construction."
          : "This product detail is not served correctly by the API yet. It therefore uses the same under construction layout."}
        primaryHref="/store"
        primaryLabel={locale === "fr" ? "Retour a la boutique" : "Back to store"}
        secondaryLabel={locale === "fr" ? "Recharger la page" : "Reload page"}
        onSecondaryClick={() => {
          window.location.reload();
        }}
      />
    );
  }

  if (!product) {
    return (
      <main className={isDark ? "min-h-screen bg-black text-white pb-24" : "min-h-screen bg-stone-100 text-stone-950 pb-24"}>
        <NavbarSection />
        <section className="px-4 py-10 sm:px-8">
          <div className="mx-auto max-w-4xl">
            <div className={isLoading
              ? (isDark ? "rounded-2xl border border-dashed border-white/10 bg-zinc-950/60 px-6 py-5 text-sm text-zinc-400" : "rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-5 text-sm text-stone-600")
              : (isDark ? "rounded-2xl border border-red-500/20 bg-red-500/10 px-6 py-5 text-sm text-red-200" : "rounded-2xl border border-red-300 bg-red-50 px-6 py-5 text-sm text-red-700")}
            >
              {isLoading ? copy.loading : (errorMessage || copy.failed)}
            </div>
          </div>
        </section>
      </main>
    );
  }

  const images = product.images.length > 0 ? product.images : [product.cover_url.large];
  const currentImage = images[Math.min(activeImage, images.length - 1)] || product.cover_url.large;

  async function handleAddToCart() {
    const apiBaseUrl = getPublicCartApiBaseUrl();
    const token = getBackendAuthToken();
    const currentProduct = product;

    if (!apiBaseUrl || !token) {
      setCartMessage(copy.cartAuthRequired);
      return;
    }

    if (!currentProduct) {
      return;
    }

    setIsAddingToCart(true);
    setCartMessage(null);

    try {
      const response = await listenerFetch(buildCurrencyUrl(`${apiBaseUrl}/cart/items`, currency), {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          product_slug: currentProduct.slug,
          qty: 1,
        }),
      });

      if (!response.ok) {
        throw new Error(response.status === 401 ? copy.cartAuthRequired : `Unable to add product to cart (${response.status}).`);
      }

      setCartMessage(copy.addedToCart);
      window.dispatchEvent(new Event("rg-cart-changed"));
    } catch (error) {
      setCartMessage(toUserFacingErrorMessage(error instanceof Error ? error.message : "Unable to add product to cart.", locale));
    } finally {
      setIsAddingToCart(false);
    }
  }

  return (
    <main className={isDark ? "min-h-screen bg-black text-white" : "min-h-screen bg-stone-100 text-stone-950"}>
      <NavbarSection />

      <section className="px-4 py-8 sm:px-8 sm:py-10">
        <div className="mx-auto max-w-6xl">
          <Link href={buildCurrencyUrl("/store", currency)} className={isDark ? "inline-flex items-center gap-1.5 text-sm text-zinc-400 transition hover:text-white" : "inline-flex items-center gap-1.5 text-sm text-stone-600 transition hover:text-stone-950"}>
            <ChevronLeftIcon />
            {copy.back}
          </Link>

          <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_24rem]">
            <div className="space-y-5">
              <div className="overflow-hidden rounded-[2rem]">
                <ImageWithFallback src={currentImage} alt={product.title} width={1400} height={1000} className="aspect-[4/3] w-full object-cover" />
              </div>

              {images.length > 1 ? (
                <div className="grid grid-cols-4 gap-3">
                  {images.map((image, index) => (
                    <button
                      key={`${product.slug}-${index}`}
                      type="button"
                      onClick={() => setActiveImage(index)}
                      className={activeImage === index
                        ? "overflow-hidden rounded-2xl border-2 border-brand-500"
                        : isDark
                          ? "overflow-hidden rounded-2xl border border-white/10"
                          : "overflow-hidden rounded-2xl border border-stone-300"}
                    >
                      <ImageWithFallback src={image} alt={`${product.title} ${index + 1}`} width={240} height={240} className="aspect-square w-full object-cover" />
                    </button>
                  ))}
                </div>
              ) : null}

              <section className={isDark ? "rounded-[2rem] border border-white/10 bg-zinc-950/80 p-6" : "rounded-[2rem] border border-stone-300 bg-white p-6"}>
                <h2 className="text-xl font-black tracking-tight">{copy.description}</h2>
                <p className={isDark ? "mt-4 text-base leading-8 text-zinc-300" : "mt-4 text-base leading-8 text-stone-700"}>{product.description}</p>
              </section>
            </div>

            <aside className="space-y-5 lg:sticky lg:top-24">
              <section className={isDark ? "rounded-[2rem] border border-white/10 bg-zinc-950/80 p-6" : "rounded-[2rem] border border-stone-300 bg-white p-6"}>
                <div className={isDark ? "text-xs uppercase tracking-[0.18em] text-zinc-500" : "text-xs uppercase tracking-[0.18em] text-stone-500"}>{product.category || product.type}</div>
                <h1 className="mt-3 text-3xl font-black tracking-tight">{product.title}</h1>
                <p className={isDark ? "mt-3 text-sm text-zinc-400" : "mt-3 text-sm text-stone-600"}>
                  {copy.by} <Link href={buildCurrencyUrl(`/artists/${product.artist_slug}`, currency)} className="font-semibold hover:underline">@{product.artist_name}</Link>
                </p>
                <p className="mt-5 text-3xl font-black">{product.price_label || (product.price > 0 ? formatMoney(product.price, product.currency, locale === "fr" ? "fr-FR" : "en-US") : (locale === "fr" ? "Prix bientôt" : "Price soon"))}</p>

                <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
                  <div>
                    <p className={isDark ? "text-xs uppercase tracking-[0.18em] text-zinc-500" : "text-xs uppercase tracking-[0.18em] text-stone-500"}>{copy.stock}</p>
                    <p className="mt-2 text-sm font-semibold">{product.stock}</p>
                  </div>
                  <div>
                    <p className={isDark ? "text-xs uppercase tracking-[0.18em] text-zinc-500" : "text-xs uppercase tracking-[0.18em] text-stone-500"}>{copy.category}</p>
                    <p className="mt-2 text-sm font-semibold">{product.category || product.type}</p>
                  </div>
                </div>

                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    onClick={handleAddToCart}
                    disabled={isAddingToCart || !(product.price > 0)}
                    className={isDark ? "inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-black transition hover:bg-zinc-200 disabled:opacity-60 sm:w-auto" : "inline-flex w-full items-center justify-center gap-2 rounded-xl bg-stone-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-stone-800 disabled:opacity-60 sm:w-auto"}
                  >
                    <CartIcon />
                    {copy.buy}
                  </button>
                  <ShareButton isDark={isDark} label={copy.share} copiedLabel={locale === "fr" ? "Copie !" : "Copied!"} />
                </div>
                {cartMessage ? (
                  <div className={isDark ? "mt-4 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-zinc-300" : "mt-4 rounded-xl border border-stone-300 bg-stone-50 px-4 py-3 text-sm text-stone-700"}>
                    {cartMessage}
                  </div>
                ) : null}
              </section>

              <section className={isDark ? "rounded-[2rem] border border-white/10 bg-zinc-950/80 p-6" : "rounded-[2rem] border border-stone-300 bg-white p-6"}>
                <h2 className="text-lg font-semibold">{copy.related}</h2>
                <div className="mt-4 space-y-3">
                  {product.related_products.length > 0 ? product.related_products.map((item) => (
                    <Link key={item.id} href={`/store/${item.slug}`} className={isDark ? "flex items-center gap-3 rounded-xl border border-white/10 bg-black/35 p-3 transition hover:border-white/20" : "flex items-center gap-3 rounded-xl border border-stone-300 bg-stone-50 p-3 transition hover:border-stone-500"}>
                      <ImageWithFallback src={item.cover_url.small} alt={item.title} width={48} height={48} className="h-12 w-12 rounded-xl object-cover" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">{item.title}</p>
                        <p className={isDark ? "truncate text-xs text-zinc-400" : "truncate text-xs text-stone-600"}>@{item.artist_name}</p>
                      </div>
                      <p className="text-sm font-bold">${item.price}</p>
                    </Link>
                  )) : (
                    <div className={isDark ? "rounded-xl border border-dashed border-white/10 bg-black/35 p-4 text-sm text-zinc-400" : "rounded-xl border border-dashed border-stone-300 bg-stone-50 p-4 text-sm text-stone-600"}>
                      {copy.noRelated}
                    </div>
                  )}
                </div>
              </section>
            </aside>
          </div>
        </div>
      </section>

      <FooterSection />
    </main>
  );
}
