"use client";

import { useState } from "react";
import { ProfileShell, getProfile } from "@/components/profile/profile-shell";
import { usePreferences } from "@/components/ui/preferences-provider";
import { type SessionUser } from "@/lib/auth-constants";

const SECTIONS = ["profile", "password", "notifications", "privacy"] as const;
type Section = (typeof SECTIONS)[number];

export function ProfileSettingsPage({ username, user, section }: { username: string; user: SessionUser; section: string }) {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";
  const profile = getProfile(username);

  const activeSection = (SECTIONS.includes(section as Section) ? section : "profile") as Section;
  const [saved, setSaved] = useState(false);

  const copy = locale === "fr"
    ? {
        title: "Paramètres", profile: "Profil", password: "Mot de passe", notifications: "Notifications", privacy: "Confidentialité",
        save: "Enregistrer", saving: "Enregistré !",
        name: "Nom complet", bio: "Biographie", city: "Ville", website: "Site web",
        currentPwd: "Mot de passe actuel", newPwd: "Nouveau mot de passe", confirmPwd: "Confirmer",
        notifFollower: "Nouvel abonné", notifLike: "Nouveau like", notifComment: "Nouveau commentaire", notifMessage: "Nouveau message",
        privacyProfile: "Profil public", privacyTracks: "Sons visibles par tous", dangerTitle: "Zone de danger", deleteAccount: "Supprimer le compte", deleteWarning: "Action irréversible.",
      }
    : {
        title: "Settings", profile: "Profile", password: "Password", notifications: "Notifications", privacy: "Privacy",
        save: "Save", saving: "Saved!",
        name: "Full name", bio: "Bio", city: "City", website: "Website",
        currentPwd: "Current password", newPwd: "New password", confirmPwd: "Confirm",
        notifFollower: "New follower", notifLike: "New like", notifComment: "New comment", notifMessage: "New message",
        privacyProfile: "Public profile", privacyTracks: "Tracks visible to everyone", dangerTitle: "Danger zone", deleteAccount: "Delete account", deleteWarning: "This action is irreversible.",
      };

  const [notifs, setNotifs] = useState({ follower: true, like: true, comment: false, message: true });
  const [privacy, setPrivacy] = useState({ publicProfile: true, publicTracks: true });

  const card = isDark ? "rounded-[1.75rem] border border-white/10 bg-zinc-950/85 p-6" : "rounded-[1.75rem] border border-stone-200 bg-white p-6";
  const inputClass = isDark ? "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-zinc-600 outline-none transition focus:border-white/30" : "w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-950 placeholder-stone-400 outline-none transition focus:border-stone-400";
  const labelClass = isDark ? "mb-1.5 block text-xs font-semibold uppercase tracking-[0.15em] text-zinc-400" : "mb-1.5 block text-xs font-semibold uppercase tracking-[0.15em] text-stone-500";
  const muted = isDark ? "text-zinc-400" : "text-stone-500";
  const tabBase = "px-4 py-2 text-sm font-semibold rounded-xl transition";
  const tabActive = isDark ? "bg-white/15 text-white" : "bg-stone-200 text-stone-900";
  const tabInactive = isDark ? "text-zinc-500 hover:text-zinc-300" : "text-stone-400 hover:text-stone-700";

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <ProfileShell username={username}>
      <div className="space-y-5">
        {/* Section tabs */}
        <div className={`${card} flex flex-wrap gap-2`}>
          {SECTIONS.map((s) => (
            <a key={s} href={`/${username}/settings/${s}`} className={`${tabBase} ${activeSection === s ? tabActive : tabInactive}`}>
              {copy[s]}
            </a>
          ))}
        </div>

        {/* Profile */}
        {activeSection === "profile" && (
          <form onSubmit={handleSave} className={`${card} space-y-5`}>
            <div><label className={labelClass}>{copy.name}</label><input type="text" defaultValue={profile.full_name} className={inputClass} /></div>
            <div><label className={labelClass}>{copy.bio}</label><textarea rows={3} defaultValue={profile.bio} className={`${inputClass} resize-none`} /></div>
            <div><label className={labelClass}>{copy.city}</label><input type="text" defaultValue={profile.city} className={inputClass} /></div>
            <div><label className={labelClass}>{copy.website}</label><input type="url" placeholder="https://" className={inputClass} /></div>
            <button type="submit" className={isDark ? "w-full rounded-xl bg-white py-3 text-sm font-semibold text-black hover:bg-zinc-200" : "w-full rounded-xl bg-stone-950 py-3 text-sm font-semibold text-white hover:bg-stone-800"}>
              {saved ? copy.saving : copy.save}
            </button>
          </form>
        )}

        {/* Password */}
        {activeSection === "password" && (
          <form onSubmit={handleSave} className={`${card} space-y-5`}>
            <div><label className={labelClass}>{copy.currentPwd}</label><input type="password" className={inputClass} /></div>
            <div><label className={labelClass}>{copy.newPwd}</label><input type="password" className={inputClass} /></div>
            <div><label className={labelClass}>{copy.confirmPwd}</label><input type="password" className={inputClass} /></div>
            <button type="submit" className={isDark ? "w-full rounded-xl bg-white py-3 text-sm font-semibold text-black hover:bg-zinc-200" : "w-full rounded-xl bg-stone-950 py-3 text-sm font-semibold text-white hover:bg-stone-800"}>
              {saved ? copy.saving : copy.save}
            </button>
          </form>
        )}

        {/* Notifications */}
        {activeSection === "notifications" && (
          <div className={`${card} space-y-4`}>
            {([["follower", copy.notifFollower], ["like", copy.notifLike], ["comment", copy.notifComment], ["message", copy.notifMessage]] as const).map(([key, label]) => (
              <label key={key} className="flex cursor-pointer items-center justify-between gap-4">
                <span className={`text-sm ${muted}`}>{label}</span>
                <input type="checkbox" checked={notifs[key]} onChange={(e) => setNotifs((n) => ({ ...n, [key]: e.target.checked }))} className="h-4 w-4 rounded" />
              </label>
            ))}
          </div>
        )}

        {/* Privacy */}
        {activeSection === "privacy" && (
          <div className="space-y-4">
            <div className={`${card} space-y-4`}>
              {([["publicProfile", copy.privacyProfile], ["publicTracks", copy.privacyTracks]] as const).map(([key, label]) => (
                <label key={key} className="flex cursor-pointer items-center justify-between gap-4">
                  <span className={`text-sm ${muted}`}>{label}</span>
                  <input type="checkbox" checked={privacy[key]} onChange={(e) => setPrivacy((p) => ({ ...p, [key]: e.target.checked }))} className="h-4 w-4 rounded" />
                </label>
              ))}
            </div>
            <div className={`rounded-2xl border p-6 ${isDark ? "border-red-500/20 bg-red-500/5" : "border-red-200 bg-red-50"}`}>
              <p className={`mb-2 text-xs font-semibold uppercase tracking-[0.15em] ${isDark ? "text-red-400" : "text-red-600"}`}>{copy.dangerTitle}</p>
              <p className={`mb-4 text-xs ${isDark ? "text-red-400/70" : "text-red-500"}`}>{copy.deleteWarning}</p>
              <button type="button" className={`rounded-xl border px-4 py-2 text-sm font-semibold transition ${isDark ? "border-red-500/30 text-red-400 hover:bg-red-500/10" : "border-red-300 text-red-600 hover:bg-red-100"}`}>
                {copy.deleteAccount}
              </button>
            </div>
          </div>
        )}
      </div>
    </ProfileShell>
  );
}
