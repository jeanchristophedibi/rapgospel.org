"use client";

import { useState } from "react";
import { ApplePillSwitch } from "@/components/ui/apple-switch";
import { usePreferences } from "@/components/ui/preferences-provider";
import { type SessionUser } from "@/lib/auth-constants";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

const CATEGORIES = ["music", "gear", "merch", "service"] as const;

export function StoreEditPage({ slug, user }: { slug: string; user: SessionUser }) {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";

  const product = {
    title: slug.replace(/-/g, " "),
    category: "music" as (typeof CATEGORIES)[number],
    price: 0,
    summary: "",
    stockLabel: locale === "fr" ? "Indisponible tant que l'API produit n'est pas branchée" : "Unavailable until product API is connected",
    formatLabel: locale === "fr" ? "À définir" : "To be defined",
    image: "/images/default-sq1.jpg",
  };
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({
    title: product.title,
    category: product.category,
    price: String(product.price),
    description: product.summary,
    stock: product.stockLabel,
    format: product.formatLabel,
  });

  const copy = locale === "fr"
    ? {
        title: "Modifier le produit", sub: "Mettez à jour les informations de votre article.",
        name: "Nom du produit", category: "Catégorie", price: "Prix (€)", description: "Description",
        stock: "Stock / disponibilité", format: "Format", cover: "Image du produit",
        save: "Enregistrer", saving: "Enregistré !",
        dangerTitle: "Zone de danger", archive: "Archiver le produit", delete: "Supprimer le produit",
        archiveWarn: "L'article ne sera plus visible mais les données sont conservées.",
        deleteWarn: "Suppression irréversible. Toutes les données et ventes liées seront perdues.",
        categories: { music: "Musique", gear: "Équipement", merch: "Merch", service: "Service" },
      }
    : {
        title: "Edit product", sub: "Update your item's information.",
        name: "Product name", category: "Category", price: "Price (€)", description: "Description",
        stock: "Stock / availability", format: "Format", cover: "Product image",
        save: "Save changes", saving: "Saved!",
        dangerTitle: "Danger zone", archive: "Archive product", delete: "Delete product",
        archiveWarn: "The item will no longer be visible but data is preserved.",
        deleteWarn: "Permanent deletion. All data and linked sales will be lost.",
        categories: { music: "Music", gear: "Gear", merch: "Merch", service: "Service" },
      };

  const card = isDark ? "rounded-[1.75rem] border border-white/10 bg-zinc-950/85 p-5 sm:p-6 md:p-8" : "rounded-[1.75rem] border border-stone-200 bg-white p-5 sm:p-6 md:p-8";
  const input = isDark ? "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-zinc-600 outline-none transition focus:border-white/30" : "w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-950 placeholder-stone-400 outline-none transition focus:border-stone-400";
  const label = isDark ? "mb-1.5 block text-xs font-semibold uppercase tracking-[0.15em] text-zinc-400" : "mb-1.5 block text-xs font-semibold uppercase tracking-[0.15em] text-stone-500";
  const muted = isDark ? "text-zinc-400" : "text-stone-500";
  const mutedSm = isDark ? "text-zinc-500" : "text-stone-400";
  const btn = isDark ? "w-full rounded-xl bg-white py-3 text-sm font-semibold text-black transition hover:bg-zinc-200" : "w-full rounded-xl bg-stone-950 py-3 text-sm font-semibold text-white transition hover:bg-stone-800";

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <DashboardShell user={user}>
      <div className="mx-auto max-w-2xl px-0 py-0 sm:px-4 sm:py-6">
        <div className={`mb-6 ${card}`}>
          <p className={`text-xs uppercase tracking-[0.18em] ${mutedSm}`}>Store</p>
          <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">{copy.title}</h1>
          <p className={`mt-2 text-sm ${muted}`}>{copy.sub}</p>
        </div>

        <form onSubmit={handleSave} className={`${card} space-y-5`}>
          {/* Cover preview */}
          <div>
            <p className={label}>{copy.cover}</p>
            <div className="relative h-36 overflow-hidden rounded-2xl">
              <img src={product.image} alt={product.title} className="h-full w-full object-cover" />
              <div className={`absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition hover:opacity-100 cursor-pointer`}>
                <p className="text-sm font-semibold text-white">Changer →</p>
                <input type="file" accept="image/*" className="sr-only" />
              </div>
            </div>
          </div>

          <div><label className={label}>{copy.name}</label><input required value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} className={input} /></div>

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

          <div><label className={label}>{copy.format}</label><input value={form.format} onChange={(e) => setForm((f) => ({ ...f, format: e.target.value }))} className={input} /></div>
          <div><label className={label}>{copy.price}</label><input type="number" min="0" step="0.01" required value={form.price} onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))} className={input} /></div>
          <div><label className={label}>{copy.stock}</label><input value={form.stock} onChange={(e) => setForm((f) => ({ ...f, stock: e.target.value }))} className={input} /></div>
          <div><label className={label}>{copy.description}</label><textarea rows={4} required value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} className={`${input} resize-none`} /></div>

          <button type="submit" className={btn}>{saved ? copy.saving : copy.save}</button>
        </form>

        {/* Danger zone */}
        <div className={`mt-5 rounded-2xl border p-5 sm:p-6 space-y-4 ${isDark ? "border-red-500/20 bg-red-500/5" : "border-red-200 bg-red-50"}`}>
          <p className={`text-xs font-semibold uppercase tracking-[0.15em] ${isDark ? "text-red-400" : "text-red-600"}`}>{copy.dangerTitle}</p>
          {[
            { label: copy.archive, warn: copy.archiveWarn },
            { label: copy.delete, warn: copy.deleteWarn },
          ].map((d) => (
            <div key={d.label} className={`rounded-xl border p-4 ${isDark ? "border-red-500/15" : "border-red-200"}`}>
              <p className={`text-sm font-semibold ${isDark ? "text-red-300" : "text-red-700"}`}>{d.label}</p>
              <p className={`mt-1 text-xs ${isDark ? "text-red-400/70" : "text-red-500"}`}>{d.warn}</p>
              <button type="button" className={`mt-3 w-full rounded-xl border px-4 py-2 text-sm font-semibold transition sm:w-auto ${isDark ? "border-red-500/30 text-red-400 hover:bg-red-500/10" : "border-red-300 text-red-600 hover:bg-red-100"}`}>{d.label}</button>
            </div>
          ))}
        </div>
      </div>
    </DashboardShell>
  );
}
