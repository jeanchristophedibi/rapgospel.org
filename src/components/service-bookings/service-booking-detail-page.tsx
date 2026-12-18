"use client";

import Link from "next/link";
import { usePreferences } from "@/components/ui/preferences-provider";
import { BackLink } from "@/components/ui/back-link";
import { NavbarSection } from "@/components/sections/navbar-section";
import { FooterSection } from "@/components/sections/footer-section";
import { bookings } from "@/components/service-bookings/service-bookings-page";
import { type SessionUser } from "@/lib/auth-constants";

export function ServiceBookingDetailPage({ id, user }: { id: string; user: SessionUser }) {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";
  const booking = bookings.find((b) => b.id === id) ?? bookings[0];

  const copy = locale === "fr"
    ? {
        back: "Mes réservations", title: "Détail de la réservation",
        ref: "Référence", service: "Service", provider: "Prestataire",
        bookedOn: "Réservé le", scheduledAt: "Prévu le", amount: "Montant", status: "Statut",
        note: "Note", contactProvider: "Contacter le prestataire", cancel: "Annuler la réservation",
        cancelWarn: "L'annulation peut entraîner des frais selon les conditions du prestataire.",
        download: "Télécharger la confirmation",
      }
    : {
        back: "My bookings", title: "Booking detail",
        ref: "Reference", service: "Service", provider: "Provider",
        bookedOn: "Booked on", scheduledAt: "Scheduled", amount: "Amount", status: "Status",
        note: "Note", contactProvider: "Contact provider", cancel: "Cancel booking",
        cancelWarn: "Cancellation may incur fees depending on the provider's terms.",
        download: "Download confirmation",
      };

  const bg = isDark ? "bg-zinc-950 text-white" : "bg-stone-50 text-stone-950";
  const card = isDark ? "rounded-[1.75rem] border border-white/10 bg-zinc-950/85 p-6" : "rounded-[1.75rem] border border-stone-200 bg-white p-6";
  const muted = isDark ? "text-zinc-400" : "text-stone-500";
  const row = isDark ? "flex justify-between border-b border-white/8 py-3 text-sm last:border-0" : "flex justify-between border-b border-stone-200 py-3 text-sm last:border-0";
  const btnOutline = isDark ? "rounded-xl border border-white/15 px-5 py-2.5 text-sm font-semibold text-zinc-300 transition hover:border-white/30" : "rounded-xl border border-stone-300 px-5 py-2.5 text-sm font-semibold text-stone-700 transition hover:border-stone-500";

  return (
    <div className={`min-h-screen ${bg}`}>
      <NavbarSection />
      <div className="mx-auto max-w-2xl px-4 py-12">
        <BackLink href="/service_bookings" label={copy.back} isDark={isDark} className="mb-6" />

        <div className={`${card} mb-5`}>
          <p className={`text-xs uppercase tracking-[0.18em] ${isDark ? "text-zinc-500" : "text-stone-400"}`}>Service Booking</p>
          <h1 className="mt-2 text-xl font-black tracking-tight">{booking.service}</h1>
          <p className={`mt-1 text-sm ${muted}`}>{booking.provider}</p>
        </div>

        <div className={card}>
          <div className={row}><span className={muted}>{copy.ref}</span><span className="font-mono font-semibold">{booking.id.toUpperCase()}</span></div>
          <div className={row}><span className={muted}>{copy.service}</span><span className="font-semibold">{booking.service}</span></div>
          <div className={row}><span className={muted}>{copy.provider}</span><span className="font-semibold">{booking.provider}</span></div>
          <div className={row}><span className={muted}>{copy.bookedOn}</span><span className="font-semibold">{booking.date}</span></div>
          <div className={row}><span className={muted}>{copy.scheduledAt}</span><span className="font-semibold">{booking.scheduledAt}</span></div>
          <div className={row}><span className={muted}>{copy.amount}</span><span className="font-semibold">{booking.amount} €</span></div>
          <div className={row}><span className={muted}>{copy.status}</span><span className="font-semibold capitalize">{booking.status}</span></div>
          {booking.note && (
            <div className={`py-3 text-sm`}>
              <p className={`mb-1 text-xs font-semibold uppercase tracking-wide ${muted}`}>{copy.note}</p>
              <p className={muted}>{booking.note}</p>
            </div>
          )}

          <div className="flex flex-wrap gap-3 border-t pt-4 border-white/8">
            <button className={btnOutline}>{copy.contactProvider}</button>
            <button className={btnOutline}>{copy.download}</button>
            {booking.status !== "completed" && booking.status !== "cancelled" && (
              <button className={`rounded-xl border px-5 py-2.5 text-sm font-semibold transition ${isDark ? "border-red-500/30 text-red-400 hover:bg-red-500/10" : "border-red-300 text-red-600 hover:bg-red-100"}`}>{copy.cancel}</button>
            )}
          </div>
          {booking.status !== "completed" && booking.status !== "cancelled" && (
            <p className={`mt-3 text-xs ${isDark ? "text-zinc-500" : "text-stone-400"}`}>{copy.cancelWarn}</p>
          )}
        </div>
      </div>
      <FooterSection />
    </div>
  );
}
