"use client";

import Link from "next/link";
import { usePreferences } from "@/components/ui/preferences-provider";
import { NavbarSection } from "@/components/sections/navbar-section";
import { FooterSection } from "@/components/sections/footer-section";
import { type SessionUser } from "@/lib/auth-constants";

export type ServiceBooking = {
  id: string;
  service: string;
  provider: string;
  date: string;
  scheduledAt: string;
  amount: number;
  status: "confirmed" | "pending" | "completed" | "cancelled";
  note: string;
};

export const bookings: ServiceBooking[] = [];

const statusColors = {
  confirmed: { dark: "border-white/15 bg-white/8 text-zinc-300", light: "border-stone-300 bg-stone-100 text-stone-600" },
  pending: { dark: "border-yellow-500/25 bg-yellow-500/10 text-yellow-400", light: "border-yellow-400 bg-yellow-50 text-yellow-700" },
  completed: { dark: "border-white/15 bg-white/8 text-zinc-400", light: "border-stone-200 bg-stone-50 text-stone-500" },
  cancelled: { dark: "border-red-500/25 bg-red-500/10 text-red-400", light: "border-red-400 bg-red-50 text-red-700" },
};

export function ServiceBookingsPage({ user }: { user: SessionUser }) {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";

  const copy = locale === "fr"
    ? {
        title: "Mes réservations", sub: "Suivi de vos prestations de service réservées.",
        subLabel: "Service Bookings", total: "Réservations", confirmed: "Confirmées", totalSpent: "Dépenses",
        empty: "Aucune réservation.",
        statusLabels: { confirmed: "Confirmé", pending: "En attente", completed: "Terminé", cancelled: "Annulé" },
        scheduledAt: "Prévu le", viewDetail: "Voir",
      }
    : {
        title: "My bookings", sub: "Track your reserved service bookings.",
        subLabel: "Service Bookings", total: "Bookings", confirmed: "Confirmed", totalSpent: "Spent",
        empty: "No bookings yet.",
        statusLabels: { confirmed: "Confirmed", pending: "Pending", completed: "Completed", cancelled: "Cancelled" },
        scheduledAt: "Scheduled", viewDetail: "View",
      };

  const bg = isDark ? "bg-zinc-950 text-white" : "bg-stone-50 text-stone-950";
  const card = isDark ? "rounded-[1.75rem] border border-white/10 bg-zinc-950/85 p-6" : "rounded-[1.75rem] border border-stone-200 bg-white p-6";
  const innerCard = isDark ? "rounded-[1.25rem] border border-white/10 bg-black/35 p-4" : "rounded-[1.25rem] border border-stone-200 bg-stone-50 p-4";
  const subLabel = isDark ? "text-xs uppercase tracking-[0.18em] text-zinc-500" : "text-xs uppercase tracking-[0.18em] text-stone-400";
  const muted = isDark ? "text-zinc-400" : "text-stone-500";
  const mutedSm = isDark ? "text-zinc-500" : "text-stone-400";
  const item = isDark ? "rounded-2xl border border-white/8 bg-black/20 p-4" : "rounded-2xl border border-stone-200 bg-stone-50 p-4";

  const confirmedCount = bookings.filter((b) => b.status === "confirmed").length;
  const totalSpent = bookings.filter((b) => b.status !== "cancelled").reduce((s, b) => s + b.amount, 0);

  return (
    <div className={`min-h-screen ${bg}`}>
      <NavbarSection />
      <div className="mx-auto max-w-5xl px-4 py-12">
        <div className={`mb-6 ${card}`}>
          <p className={subLabel}>{copy.subLabel}</p>
          <h1 className="mt-2 text-2xl font-black tracking-tight">{copy.title}</h1>
          <p className={`mt-1 text-sm ${muted}`}>{copy.sub}</p>
        </div>

        {/* Stats */}
        <div className="mb-5 grid gap-4 sm:grid-cols-3">
          {[
            { label: copy.total, value: bookings.length },
            { label: copy.confirmed, value: confirmedCount },
            { label: copy.totalSpent, value: `${totalSpent} €` },
          ].map((s) => (
            <div key={s.label} className={innerCard}>
              <p className={subLabel}>{s.label}</p>
              <p className="mt-2 text-3xl font-black">{s.value}</p>
            </div>
          ))}
        </div>

        {/* List */}
        <div className={card}>
          {bookings.length === 0 ? (
            <p className={`text-sm ${muted}`}>{copy.empty}</p>
          ) : (
            <div className="space-y-3">
              {bookings.map((booking) => {
                const sc = statusColors[booking.status];
                return (
                  <div key={booking.id} className={item}>
                    <div className="flex flex-wrap items-start gap-3">
                      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border text-xs font-black ${isDark ? "border-white/15 bg-white/8" : "border-stone-200 bg-stone-100 text-stone-700"}`}>
                        {booking.service.slice(0, 1)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold">{booking.service}</p>
                        <p className={`text-xs ${mutedSm}`}>{booking.provider} · {copy.scheduledAt} {booking.scheduledAt}</p>
                        {booking.note && <p className={`mt-1 text-xs ${muted} line-clamp-1`}>{booking.note}</p>}
                      </div>
                      <div className="flex flex-col items-end gap-1.5">
                        <span className="text-sm font-black">{booking.amount} €</span>
                        <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${isDark ? sc.dark : sc.light}`}>
                          {copy.statusLabels[booking.status]}
                        </span>
                      </div>
                    </div>
                    <div className="mt-3 flex gap-2">
                      <Link href={`/service_bookings/${booking.id}`} className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${isDark ? "border-white/10 text-zinc-400 hover:border-white/25 hover:text-white" : "border-stone-200 text-stone-500 hover:border-stone-400"}`}>
                        {copy.viewDetail}
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
      <FooterSection />
    </div>
  );
}
