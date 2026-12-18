"use client";

import { ProfileShell, getProfile } from "@/components/profile/profile-shell";
import { usePreferences } from "@/components/ui/preferences-provider";

const pressPhotos: string[] = [];

export function ProfilePressKitPage({ username }: { username: string }) {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";
  const profile = getProfile(username);

  const copy = locale === "fr"
    ? {
        title: "Dossier de presse",
        bioTitle: "Biographie",
        photosTitle: "Photos presse",
        statsTitle: "Chiffres clés",
        download: "Télécharger le kit complet",
        followers: "Abonnés",
        tracks: "Sons",
        albums: "Albums",
        contact: "Contact presse",
        contactSub: "Pour les demandes médias, interviews et partenariats.",
        contactBtn: "Envoyer un message",
      }
    : {
        title: "Press Kit",
        bioTitle: "Biography",
        photosTitle: "Press Photos",
        statsTitle: "Key Numbers",
        download: "Download full kit",
        followers: "Followers",
        tracks: "Tracks",
        albums: "Albums",
        contact: "Press Contact",
        contactSub: "For media inquiries, interviews and partnerships.",
        contactBtn: "Send a message",
      };

  const card = isDark ? "rounded-[1.5rem] border border-white/10 bg-zinc-950/85 p-6" : "rounded-[1.5rem] border border-stone-200 bg-white p-6";
  const innerCard = isDark ? "rounded-[1.25rem] border border-white/10 bg-black/35 p-4" : "rounded-[1.25rem] border border-stone-200 bg-stone-50 p-4";
  const subLabel = isDark ? "text-xs uppercase tracking-[0.18em] text-zinc-500" : "text-xs uppercase tracking-[0.18em] text-stone-400";
  const muted = isDark ? "text-zinc-400" : "text-stone-500";

  return (
    <ProfileShell username={username}>
      <div className="space-y-5">
        {/* Header */}
        <div className={`${card} flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between`}>
          <div>
            <p className={subLabel}>Press Kit</p>
            <h2 className="mt-2 text-2xl font-black tracking-tight">{copy.title}</h2>
            <p className={`mt-1 text-sm ${muted}`}>{profile.full_name} · {profile.city}</p>
          </div>
          <button className={`w-full shrink-0 rounded-xl px-5 py-2.5 text-sm font-semibold transition sm:w-auto ${isDark ? "bg-white text-black hover:bg-zinc-200" : "bg-stone-950 text-white hover:bg-stone-800"}`}>
            {copy.download}
          </button>
        </div>

        {/* Bio */}
        <div className={card}>
          <p className={`mb-3 ${subLabel}`}>{copy.bioTitle}</p>
          <p className={`text-sm leading-7 ${muted}`}>
            {profile.bio} Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[
            { label: copy.followers, value: profile.followers.toLocaleString() },
            { label: copy.tracks, value: profile.tracks },
            { label: copy.albums, value: profile.albums },
          ].map((s) => (
            <div key={s.label} className={innerCard}>
              <p className={subLabel}>{s.label}</p>
              <p className="mt-2 text-2xl font-black">{s.value}</p>
            </div>
          ))}
        </div>

        {/* Press photos */}
        <div className={card}>
          <p className={`mb-4 ${subLabel}`}>{copy.photosTitle}</p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {pressPhotos.map((src, i) => (
              <div key={i} className="group relative aspect-square overflow-hidden rounded-2xl">
                <img src={src} alt={`Press photo ${i + 1}`} className="h-full w-full object-cover transition group-hover:scale-105" />
                <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition group-hover:opacity-100">
                  <span className="text-xs font-bold text-white">↓ DL</span>
                </div>
              </div>
            ))}
            {pressPhotos.length === 0 && (
              <div className={`col-span-full rounded-2xl border p-4 text-sm ${isDark ? "border-white/10 bg-black/20 text-zinc-400" : "border-stone-200 bg-stone-50 text-stone-500"}`}>
                {locale === "fr"
                  ? "Aucune photo presse n'est encore publiée pour ce profil."
                  : "No press photos are published for this profile yet."}
              </div>
            )}
          </div>
        </div>

        {/* Contact */}
        <div className={card}>
          <p className={`mb-1 ${subLabel}`}>{copy.contact}</p>
          <p className={`mb-4 text-sm ${muted}`}>{copy.contactSub}</p>
          <button className={`w-full rounded-xl px-5 py-2.5 text-sm font-semibold transition sm:w-auto ${isDark ? "bg-white text-black hover:bg-zinc-200" : "bg-stone-950 text-white hover:bg-stone-800"}`}>
            {copy.contactBtn}
          </button>
        </div>
      </div>
    </ProfileShell>
  );
}
