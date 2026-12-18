"use client";

import { useState } from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { ApplePillSwitch } from "@/components/ui/apple-switch";
import { BackLink } from "@/components/ui/back-link";
import { usePreferences } from "@/components/ui/preferences-provider";
import { type SessionUser } from "@/lib/auth-constants";

const CATEGORIES = ["music", "gear", "merch", "service"] as const;

export function StoreCreatePage({ user }: { user: SessionUser }) {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";
  const [done, setDone] = useState(false);
  const [form, setForm] = useState({
    title: "", category: "music", price: "", description: "", stock: "", format: "",
  });

  const copy = locale === "fr"
    ? {
        title: "Nouveau produit", sub: "Publiez un article dans la boutique RapGospel.",
        name: "Nom du produit", category: "Catégorie", price: "Prix (€)", description: "Description",
        stock: "Stock / disponibilité", format: "Format (ex: Vinyl, Service, Vetements et goodies…)",
        cover: "Image du produit", publish: "Publier", successTitle: "Produit publié !",
        successSub: "Votre article est maintenant visible dans la boutique.", back: "Retour a la boutique",
        dashboard: "Tableau de bord",
        eyebrow: "Store management",
        categories: { music: "Musique", gear: "Équipement", merch: "Vetements et goodies", service: "Service" },
      }
    : {
        title: "New product", sub: "Publish an item to the RapGospel store.",
        name: "Product name", category: "Category", price: "Price (€)", description: "Description",
        stock: "Stock / availability", format: "Format (e.g. Vinyl, Service, Apparel & goodies…)",
        cover: "Product image", publish: "Publish", successTitle: "Product published!",
        successSub: "Your item is now visible in the store.", back: "Back to store",
        dashboard: "Dashboard",
        eyebrow: "Store management",
        categories: { music: "Music", gear: "Gear", merch: "Apparel & goodies", service: "Service" },
      };

  const card = isDark ? "rounded-[1.75rem] border border-white/10 bg-zinc-950/85 p-5 sm:p-6 md:p-8" : "rounded-[1.75rem] border border-stone-200 bg-white p-5 sm:p-6 md:p-8";
  const input = isDark ? "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-zinc-600 outline-none transition focus:border-white/30" : "w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-950 placeholder-stone-400 outline-none transition focus:border-stone-400";
  const label = isDark ? "mb-1.5 block text-xs font-semibold uppercase tracking-[0.15em] text-zinc-400" : "mb-1.5 block text-xs font-semibold uppercase tracking-[0.15em] text-stone-500";
  const muted = isDark ? "text-zinc-400" : "text-stone-500";
  const mutedSm = isDark ? "text-zinc-500" : "text-stone-400";
  const btn = isDark ? "w-full rounded-xl bg-white py-3 text-sm font-semibold text-black transition hover:bg-zinc-200" : "w-full rounded-xl bg-stone-950 py-3 text-sm font-semibold text-white transition hover:bg-stone-800";

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setDone(true);
  }

  if (done) {
    return (
      <DashboardShell user={user}>
        <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
          <div className={`${card} max-w-md w-full`}>
            <div className={`mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl text-xl font-black ${isDark ? "bg-white/10 text-white" : "bg-stone-100 text-stone-900"}`}>SHOP</div>
            <h2 className="text-2xl font-black tracking-tight">{copy.successTitle}</h2>
            <p className={`mt-2 text-sm ${muted}`}>{copy.successSub}</p>
            <Link href="/dashboard/shop/store" className={`mt-6 block ${btn}`}>{copy.back}</Link>
          </div>
        </div>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell user={user}>
      <div className="mx-auto max-w-2xl px-0 py-0 sm:px-4 sm:py-2">
        <BackLink href="/dashboard/shop/store" label={copy.dashboard} isDark={isDark} />

        <div className={`mb-6 ${card}`}>
          <p className={`text-xs uppercase tracking-[0.18em] ${mutedSm}`}>{copy.eyebrow}</p>
          <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">{copy.title}</h1>
          <p className={`mt-1 text-sm ${muted}`}>{copy.sub}</p>
        </div>

        <form onSubmit={handleSubmit} className={`${card} space-y-5`}>
          {/* Cover */}
          <div>
            <p className={label}>{copy.cover}</p>
            <div className={`flex h-36 cursor-pointer items-center justify-center rounded-2xl border-2 border-dashed transition ${isDark ? "border-white/15 bg-white/3 hover:border-white/30" : "border-stone-300 bg-stone-50 hover:border-stone-400"}`}>
              <p className={`text-sm ${mutedSm}`}>+ Upload image</p>
              <input type="file" accept="image/*" className="sr-only" />
            </div>
          </div>

          <div><label className={label}>{copy.name}</label><input required value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} className={input} /></div>

          {/* Category */}
          <div>
            <label className={label}>{copy.category}</label>
            <ApplePillSwitch
              value={form.category}
              onChange={(value) => setForm((f) => ({ ...f, category: value }))}
              isDark={isDark}
              ariaLabel={copy.category}
              className="w-full overflow-x-auto"
              options={CATEGORIES.map((cat) => ({
                value: cat,
                label: copy.categories[cat],
              }))}
            />
          </div>

          <div><label className={label}>{copy.format}</label><input value={form.format} onChange={(e) => setForm((f) => ({ ...f, format: e.target.value }))} placeholder="Vinyl, CD, Service…" className={input} /></div>
          <div><label className={label}>{copy.price}</label><input type="number" min="0" step="0.01" required value={form.price} onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))} className={input} /></div>
          <div><label className={label}>{copy.stock}</label><input value={form.stock} onChange={(e) => setForm((f) => ({ ...f, stock: e.target.value }))} placeholder="Ex: 10 in stock, In stock, Remote sessions…" className={input} /></div>
          <div><label className={label}>{copy.description}</label><textarea rows={4} required value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} className={`${input} resize-none`} /></div>

          <button type="submit" className={btn}>{copy.publish}</button>
        </form>
      </div>
    </DashboardShell>
  );
}
