"use client";

import { useState } from "react";
import { EventManagementShell } from "@/components/events/event-management-shell";
import { usePreferences } from "@/components/ui/preferences-provider";
import { type SessionUser } from "@/lib/auth-constants";

const team = [
  { id: 1, username: "judah_wave", role: "Co-organisateur", avatar: "/images/default-sq3.jpg", status: "confirmed" },
  { id: 2, username: "deborah_m", role: "Artiste principal", avatar: "/images/default-sq2.jpg", status: "confirmed" },
  { id: 3, username: "sion225", role: "Technicien son", avatar: "/images/default-sq4.jpg", status: "pending" },
];

export function EventTeamPage({ slug, user }: { slug: string; user: SessionUser }) {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";
  const [showInvite, setShowInvite] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("");

  const copy = locale === "fr"
    ? { title: "Equipe", sub: "Invitez des collaborateurs et definissez leurs rôles pour cet événement.", invite: "Inviter un membre", emailLabel: "Email ou @username", roleLabel: "Role", send: "Envoyer l'invitation", cancel: "Annuler", confirmed: "Confirme", pending: "En attente", remove: "Retirer", sectionLabel: "Equipe", emailPlaceholder: "email@example.com", rolePlaceholder: "Technicien, Artiste, Benevole..." }
    : { title: "Team", sub: "Invite collaborators and define their roles for this event.", invite: "Invite member", emailLabel: "Email or @username", roleLabel: "Role", send: "Send invitation", cancel: "Cancel", confirmed: "Confirmed", pending: "Pending", remove: "Remove", sectionLabel: "Team", emailPlaceholder: "email@example.com", rolePlaceholder: "Technician, Artist, Volunteer..." };

  const card = isDark ? "rounded-[1.75rem] border border-white/10 bg-zinc-950/85 p-6 md:p-8" : "rounded-[1.75rem] border border-stone-200 bg-white p-6 md:p-8";
  const inputClass = isDark ? "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-zinc-600 outline-none transition focus:border-white/30" : "w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-950 placeholder-stone-400 outline-none transition focus:border-stone-400";
  const labelClass = isDark ? "mb-1.5 block text-xs font-semibold uppercase tracking-[0.15em] text-zinc-400" : "mb-1.5 block text-xs font-semibold uppercase tracking-[0.15em] text-stone-500";
  const muted = isDark ? "text-zinc-400" : "text-stone-500";
  const mutedSm = isDark ? "text-zinc-500" : "text-stone-400";

  return (
    <EventManagementShell slug={slug}>
      <div className="space-y-5">
        <div className={card}>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className={`text-xs uppercase tracking-[0.18em] ${mutedSm}`}>{copy.sectionLabel}</p>
              <h2 className="mt-2 text-2xl font-black tracking-tight">{copy.title}</h2>
              <p className={`mt-1 text-sm ${muted}`}>{copy.sub}</p>
            </div>
            <button type="button" onClick={() => setShowInvite(true)} className={isDark ? "w-full shrink-0 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-black transition hover:bg-zinc-200 sm:w-auto" : "w-full shrink-0 rounded-xl bg-stone-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-stone-800 sm:w-auto"}>
              + {copy.invite}
            </button>
          </div>
        </div>

        {showInvite && (
          <div className={card}>
            <div className="space-y-4">
              <div>
                <label className={labelClass}>{copy.emailLabel}</label>
                <input type="text" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} placeholder={copy.emailPlaceholder} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>{copy.roleLabel}</label>
                <input type="text" value={inviteRole} onChange={(e) => setInviteRole(e.target.value)} placeholder={copy.rolePlaceholder} className={inputClass} />
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <button type="button" onClick={() => setShowInvite(false)} className={isDark ? "w-full flex-1 rounded-xl bg-white py-3 text-sm font-semibold text-black transition hover:bg-zinc-200 sm:w-auto" : "w-full flex-1 rounded-xl bg-stone-950 py-3 text-sm font-semibold text-white transition hover:bg-stone-800 sm:w-auto"}>{copy.send}</button>
                <button type="button" onClick={() => setShowInvite(false)} className={`w-full rounded-xl border px-5 py-3 text-sm font-semibold transition sm:w-auto ${isDark ? "border-white/15 text-zinc-300 hover:border-white/30" : "border-stone-300 text-stone-600 hover:border-stone-500"}`}>{copy.cancel}</button>
              </div>
            </div>
          </div>
        )}

        <div className={card}>
          <div className="space-y-3">
            {team.map((member) => (
              <div key={member.id} className={`flex flex-col gap-4 rounded-2xl p-4 sm:flex-row sm:items-center ${isDark ? "border border-white/8 bg-black/20" : "border border-stone-200 bg-stone-50"}`}>
                <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full">
                  <img src={member.avatar} alt={member.username} className="h-full w-full object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">@{member.username}</p>
                  <p className={`truncate text-xs ${mutedSm}`}>{member.role}</p>
                </div>
                <div className="flex w-full items-center justify-between gap-3 sm:w-auto sm:justify-end">
                  <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${member.status === "confirmed" ? (isDark ? "border-white/15 bg-white/8 text-zinc-300" : "border-stone-300 bg-stone-100 text-stone-600") : (isDark ? "border-yellow-500/25 bg-yellow-500/10 text-yellow-400" : "border-yellow-400 bg-yellow-50 text-yellow-700")}`}>
                    {member.status === "confirmed" ? copy.confirmed : copy.pending}
                  </span>
                  <button type="button" className={`text-xs font-semibold transition ${isDark ? "text-zinc-500 hover:text-red-400" : "text-stone-400 hover:text-red-600"}`}>
                    {copy.remove}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </EventManagementShell>
  );
}
