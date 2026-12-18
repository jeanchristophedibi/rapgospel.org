"use client";

import { useState } from "react";
import { EventManagementShell } from "@/components/events/event-management-shell";
import { usePreferences } from "@/components/ui/preferences-provider";
import { type SessionUser } from "@/lib/auth-constants";

type AttendeeItem = {
  id: string;
  username: string;
  email: string;
  ticket: string;
  checkedIn: boolean;
  date: string;
};

const attendees: AttendeeItem[] = [];

export function EventAttendeesPage({ slug, user }: { slug: string; user: SessionUser }) {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";
  const [search, setSearch] = useState("");

  const copy = locale === "fr"
    ? { title: "Participants", sub: "Liste des participants et suivi des entrées.", total: "Total", checkedIn: "Entrés", notYet: "En attente", search: "Rechercher un participant...", ticket: "Billet", status: "Statut", in: "Entré", out: "Non entré", export: "Exporter CSV" }
    : { title: "Attendees", sub: "Attendee list and check-in tracking.", total: "Total", checkedIn: "Checked in", notYet: "Not yet", search: "Search attendee...", ticket: "Ticket", status: "Status", in: "In", out: "Not in", export: "Export CSV" };

  const filtered = attendees.filter((a) => a.username.includes(search.toLowerCase()) || a.email.includes(search.toLowerCase()));

  const card = isDark ? "rounded-[1.75rem] border border-white/10 bg-zinc-950/85 p-6 md:p-8" : "rounded-[1.75rem] border border-stone-200 bg-white p-6 md:p-8";
  const innerCard = isDark ? "rounded-[1.25rem] border border-white/10 bg-black/35 p-4" : "rounded-[1.25rem] border border-stone-200 bg-stone-50 p-4";
  const subLabel = isDark ? "text-xs uppercase tracking-[0.18em] text-zinc-500" : "text-xs uppercase tracking-[0.18em] text-stone-400";
  const inputClass = isDark ? "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-zinc-600 outline-none transition focus:border-white/30" : "w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-950 placeholder-stone-400 outline-none transition focus:border-stone-400";
  const muted = isDark ? "text-zinc-400" : "text-stone-500";
  const mutedSm = isDark ? "text-zinc-500" : "text-stone-400";

  const inCount = attendees.filter((a) => a.checkedIn).length;

  return (
    <EventManagementShell slug={slug}>
      <div className="space-y-5">
        <div className={card}>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className={subLabel}>Attendees</p>
              <h2 className="mt-2 text-2xl font-black tracking-tight">{copy.title}</h2>
              <p className={`mt-1 text-sm ${muted}`}>{copy.sub}</p>
            </div>
            <button type="button" className={`w-full shrink-0 rounded-xl border px-4 py-2.5 text-sm font-semibold transition sm:w-auto ${isDark ? "border-white/15 text-zinc-300 hover:border-white/30" : "border-stone-300 text-stone-600 hover:border-stone-500"}`}>
              {copy.export}
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { label: copy.total, value: attendees.length },
            { label: copy.checkedIn, value: inCount },
            { label: copy.notYet, value: attendees.length - inCount },
          ].map((s) => (
            <div key={s.label} className={innerCard}>
              <p className={subLabel}>{s.label}</p>
              <p className="mt-3 text-3xl font-black tracking-tight">{s.value}</p>
            </div>
          ))}
        </div>

        {/* List */}
        <div className={card}>
          <div className="mb-4">
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={copy.search} className={inputClass} />
          </div>
          <div className="space-y-2.5">
            {filtered.map((a) => (
              <div key={a.id} className={`flex flex-col gap-3 rounded-2xl p-3 sm:flex-row sm:items-center ${isDark ? "border border-white/8 bg-black/20" : "border border-stone-200 bg-stone-50"}`}>
                <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-xs font-black ${isDark ? "border-white/20 bg-white/8" : "border-stone-300 bg-stone-100 text-stone-700"}`}>
                  {a.username.slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">@{a.username}</p>
                  <p className={`truncate text-xs ${mutedSm}`}>{a.email} · {a.ticket}</p>
                </div>
                <div className="flex w-full justify-start sm:w-auto sm:justify-end">
                  <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${a.checkedIn ? (isDark ? "border-white/15 bg-white/8 text-zinc-300" : "border-stone-300 bg-stone-100 text-stone-600") : (isDark ? "border-yellow-500/25 bg-yellow-500/10 text-yellow-400" : "border-yellow-400 bg-yellow-50 text-yellow-700")}`}>
                    {a.checkedIn ? copy.in : copy.out}
                  </span>
                </div>
              </div>
            ))}
            {filtered.length === 0 && (
              <p className={`rounded-2xl border p-4 text-sm ${isDark ? "border-white/10 bg-black/20 text-zinc-400" : "border-stone-200 bg-stone-50 text-stone-500"}`}>
                {locale === "fr"
                  ? "Aucun participant n'est encore remonté. Cette liste sera alimentée dès que l'API billetterie sera branchée."
                  : "No attendees are available yet. This list will be populated once the ticketing API is connected."}
              </p>
            )}
          </div>
        </div>
      </div>
    </EventManagementShell>
  );
}
