"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { NavbarSection } from "@/components/sections/navbar-section";
import { FooterSection } from "@/components/sections/footer-section";
import { BackLink } from "@/components/ui/back-link";
import { usePreferences } from "@/components/ui/preferences-provider";
import { getPublicArtistsApiBaseUrl, mapArtistDetail, type ArtistDetailItem } from "@/lib/api/artists";
import { listenerFetch } from "@/lib/api-base-url";

type ArtistProductCategory = "music" | "gear" | "merch" | "service";

type Props = {
  username: string;
  category?: ArtistProductCategory;
};

const categoryOrder: Array<{ key?: ArtistProductCategory; labelEn: string; labelFr: string; suffix: string }> = [
  { labelEn: "All products", labelFr: "Tous les produits", suffix: "" },
  { key: "music", labelEn: "Music", labelFr: "Musique", suffix: "/music" },
  { key: "gear", labelEn: "Gear", labelFr: "Materiel", suffix: "/gear" },
  { key: "merch", labelEn: "Merch", labelFr: "Merch", suffix: "/merch" },
  { key: "service", labelEn: "Service", labelFr: "Service", suffix: "/service" },
];

export function ArtistProductsPage({ username, category }: Props) {
  const { locale, theme } = usePreferences();
  const isDark = theme === "dark";
  const [artist, setArtist] = useState<ArtistDetailItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const artistProducts: Array<{ id: number; slug: string; title: string; image: string; formatLabel: string; price: number; summary: string; stockLabel: string; category: ArtistProductCategory }> = [];
  const filteredProducts = category ? artistProducts.filter((item) => item.category === category) : artistProducts;

  const copy = locale === "fr"
    ? {
        back: "Retour au profil artiste",
        label: "Boutique artiste",
        title: "Produits, services et editions",
        subtitle: "Retrouvez la selection publiée par cet artiste: musique, matériel, merch et services.",
        cta: "Voir le profil",
        visitStore: "Ouvrir le produit",
        empty: "Aucun produit dans cette catégorie pour le moment.",
        inventory: "Catalogue",
        activeCategory: "Section active",
        policy: "Boutique info",
        itemsLabel: "articles",
        followers: "Abonnes",
        tracks: "Titres",
        policyLines: [
          "Les données produits sont temporairement indisponibles tant que l'API catalogue n'est pas branchée.",
          "Les commandes, stocks et paiements apparaitront ici dès que les endpoints artiste seront prêts.",
          "Les informations publiques du profil artiste viennent déjà de l'API artiste.",
        ],
      }
    : {
        back: "Back to artist profile",
        label: "Artist store",
        title: "Products, services and editions",
        subtitle: "Browse the artist's public catalog across music, gear, merch, and bookable services.",
        cta: "View profile",
        visitStore: "Open product",
        empty: "No products available in this category yet.",
        inventory: "Catalog",
        activeCategory: "Active section",
        policy: "Store info",
        itemsLabel: "items",
        followers: "Followers",
        tracks: "Tracks",
        policyLines: [
          "Product data is temporarily unavailable until the store catalog API is connected.",
          "Orders, inventory, and payments will appear here once artist product endpoints are ready.",
          "Public profile information already comes from the artist API.",
        ],
      };

  useEffect(() => {
    const apiBaseUrl = getPublicArtistsApiBaseUrl();

    if (!apiBaseUrl) {
      setIsLoading(false);
      return;
    }

    const controller = new AbortController();

    listenerFetch(`${apiBaseUrl}/artists/${username}`, {
      headers: { Accept: "application/json" },
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error("Unable to load artist.");
        }

        return response.json() as Promise<Record<string, unknown>>;
      })
      .then((payload) => {
        setArtist(mapArtistDetail(payload));
      })
      .catch(() => {
        setArtist(null);
      })
      .finally(() => {
        setIsLoading(false);
      });

    return () => controller.abort();
  }, [username]);

  return (
    <main className={isDark ? "min-h-screen bg-black pb-24 text-white" : "min-h-screen bg-stone-100 pb-24 text-stone-950"}>
      <NavbarSection />

      <section className="px-4 py-10 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <BackLink href={`/artists/${username}`} label={copy.back} isDark={isDark} />

          <div className="mt-7 grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
            <div className="space-y-8">
              <section className={isDark ? "overflow-hidden rounded-[2rem] border border-white/10 bg-zinc-950/85" : "overflow-hidden rounded-[2rem] border border-stone-300 bg-white"}>
                <div className="grid gap-6 p-6 md:grid-cols-[7rem_minmax(0,1fr)] md:p-8">
                  <Image src={artist?.avatar_url.medium || "/images/default-sq1.jpg"} alt={artist?.username || username} width={112} height={112} className="h-28 w-28 rounded-[1.5rem] object-cover" />
                  <div className="min-w-0">
                    <p className={isDark ? "text-xs uppercase tracking-[0.22em] text-zinc-500" : "text-xs uppercase tracking-[0.22em] text-stone-500"}>{copy.label}</p>
                    <h1 className="mt-3 text-3xl font-black tracking-tight md:text-5xl">{artist?.full_name || artist?.username || username}</h1>
                    <p className={isDark ? "mt-3 max-w-3xl text-sm leading-7 text-zinc-300" : "mt-3 max-w-3xl text-sm leading-7 text-stone-600"}>{copy.subtitle}</p>
                    <div className="mt-6 flex flex-wrap gap-3">
                      <Link href={`/artists/${username}`} className={isDark ? "inline-flex items-center rounded-full border border-white/15 px-4 py-2 text-sm transition hover:border-white/30 hover:bg-white/5" : "inline-flex items-center rounded-full border border-stone-300 px-4 py-2 text-sm transition hover:border-stone-500 hover:bg-stone-50"}>
                        {copy.cta}
                      </Link>
                      <div className={isDark ? "inline-flex items-center rounded-full border border-white/10 bg-black/35 px-4 py-2 text-sm text-zinc-300" : "inline-flex items-center rounded-full border border-stone-300 bg-stone-50 px-4 py-2 text-sm text-stone-700"}>
                        {artistProducts.length} {copy.inventory.toLowerCase()}
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              <nav className="flex flex-wrap gap-3">
                {categoryOrder.map((item) => {
                  const active = item.key === category || (!item.key && !category);
                  return (
                    <Link
                      key={item.suffix || "all"}
                      href={`/${username}/products${item.suffix}`}
                      className={active
                        ? "inline-flex items-center rounded-full bg-[#e72f89] px-5 py-2.5 text-sm font-semibold text-white"
                        : isDark
                          ? "inline-flex items-center rounded-full border border-white/10 bg-zinc-950/85 px-5 py-2.5 text-sm text-zinc-300 transition hover:border-white/25 hover:text-white"
                          : "inline-flex items-center rounded-full border border-stone-300 bg-white px-5 py-2.5 text-sm text-stone-700 transition hover:border-stone-500 hover:text-stone-950"}
                    >
                      {locale === "fr" ? item.labelFr : item.labelEn}
                    </Link>
                  );
                })}
              </nav>

              <section className={isDark ? "rounded-[2rem] border border-white/10 bg-zinc-950/85 p-6" : "rounded-[2rem] border border-stone-300 bg-white p-6"}>
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className={isDark ? "text-xs uppercase tracking-[0.22em] text-zinc-500" : "text-xs uppercase tracking-[0.22em] text-stone-500"}>{copy.activeCategory}</p>
                    <h2 className="mt-2 text-2xl font-black tracking-tight">
                      {locale === "fr"
                        ? categoryOrder.find((item) => item.key === category)?.labelFr ?? categoryOrder[0].labelFr
                        : categoryOrder.find((item) => item.key === category)?.labelEn ?? categoryOrder[0].labelEn}
                    </h2>
                  </div>
                  <p className={isDark ? "text-sm text-zinc-400" : "text-sm text-stone-600"}>{filteredProducts.length} {copy.itemsLabel}</p>
                </div>

                {filteredProducts.length === 0 ? (
                  <div className={isDark ? "mt-6 rounded-[1.5rem] border border-dashed border-white/15 bg-black/35 p-8 text-sm text-zinc-300" : "mt-6 rounded-[1.5rem] border border-dashed border-stone-300 bg-stone-50 p-8 text-sm text-stone-700"}>
                    {isLoading ? (locale === "fr" ? "Chargement du profil artiste..." : "Loading artist profile...") : copy.empty}
                  </div>
                ) : (
                  <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                    {filteredProducts.map((product) => (
                      <Link
                        key={product.id}
                        href={`/store/${product.slug}`}
                        className={isDark ? "group overflow-hidden rounded-[1.75rem] border border-white/10 bg-black/35 transition hover:border-white/20" : "group overflow-hidden rounded-[1.75rem] border border-stone-300 bg-stone-50 transition hover:border-stone-500"}
                      >
                        <div className="relative aspect-[4/3] overflow-hidden">
                          <Image src={product.image} alt={product.title} fill className="object-cover transition duration-500 group-hover:scale-[1.04]" />
                        </div>
                        <div className="space-y-4 p-5">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className={isDark ? "text-xs uppercase tracking-[0.2em] text-zinc-500" : "text-xs uppercase tracking-[0.2em] text-stone-500"}>{product.formatLabel}</p>
                              <h3 className="mt-2 text-xl font-black tracking-tight">{product.title}</h3>
                            </div>
                            <span className="text-base font-black">${product.price}</span>
                          </div>
                          <p className={isDark ? "text-sm leading-7 text-zinc-300" : "text-sm leading-7 text-stone-600"}>{product.summary}</p>
                          <div className="flex items-center justify-between gap-3">
                            <span className={isDark ? "text-xs text-zinc-500" : "text-xs text-stone-500"}>{product.stockLabel}</span>
                            <span className="text-sm font-semibold text-[#e72f89]">{copy.visitStore}</span>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </section>
            </div>

            <aside className="space-y-6">
              <section className={isDark ? "rounded-[2rem] border border-white/10 bg-zinc-950/85 p-6" : "rounded-[2rem] border border-stone-300 bg-white p-6"}>
                <h3 className="text-lg font-semibold">{copy.policy}</h3>
                <div className="mt-4 space-y-3">
                  {copy.policyLines.map((line) => (
                    <div key={line} className={isDark ? "rounded-2xl border border-white/10 bg-black/35 p-4 text-sm leading-7 text-zinc-300" : "rounded-2xl border border-stone-300 bg-stone-50 p-4 text-sm leading-7 text-stone-700"}>
                      {line}
                    </div>
                  ))}
                </div>
              </section>

              <section className={isDark ? "rounded-[2rem] border border-white/10 bg-zinc-950/85 p-6" : "rounded-[2rem] border border-stone-300 bg-white p-6"}>
                <h3 className="text-lg font-semibold">{artist?.full_name || artist?.username || username}</h3>
                <p className={isDark ? "mt-3 text-sm leading-7 text-zinc-300" : "mt-3 text-sm leading-7 text-stone-700"}>{artist?.bio || ""}</p>
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className={isDark ? "rounded-2xl border border-white/10 bg-black/35 p-4" : "rounded-2xl border border-stone-300 bg-stone-50 p-4"}>
                    <p className={isDark ? "text-xs uppercase tracking-[0.18em] text-zinc-500" : "text-xs uppercase tracking-[0.18em] text-stone-500"}>{copy.followers}</p>
                    <p className="mt-2 text-2xl font-black">{(artist?.followers_count || 0).toLocaleString(locale === "fr" ? "fr-FR" : "en-US")}</p>
                  </div>
                  <div className={isDark ? "rounded-2xl border border-white/10 bg-black/35 p-4" : "rounded-2xl border border-stone-300 bg-stone-50 p-4"}>
                    <p className={isDark ? "text-xs uppercase tracking-[0.18em] text-zinc-500" : "text-xs uppercase tracking-[0.18em] text-stone-500"}>{copy.tracks}</p>
                    <p className="mt-2 text-2xl font-black">{artist?.tracks_count || 0}</p>
                  </div>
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
