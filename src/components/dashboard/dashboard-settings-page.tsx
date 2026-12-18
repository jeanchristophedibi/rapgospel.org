"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { BackLink } from "@/components/ui/back-link";
import { ApplePillSwitch, AppleToggleSwitch } from "@/components/ui/apple-switch";
import { usePreferences } from "@/components/ui/preferences-provider";
import { detectPlatform } from "@/lib/api/artists";
import { canManageArtistPanel } from "@/lib/auth-constants";
import { type SessionUser } from "@/lib/auth-constants";
import { getBackendAuthToken, handleUnauthenticated } from "@/lib/auth-token";
import { listenerFetch } from "@/lib/api-base-url";

type Section = "profile" | "password" | "platforms" | "notifications" | "privacy";
type PlatformProfile = {
  id: number;
  serverId: number | string | null;
  platform: string;
  url: string;
  label: string;
};

type PlatformCatalogItem = {
  key: string;
  label: string;
};

function getApiBaseUrl() {
  return process.env.NEXT_PUBLIC_RAPGOSPEL_API_URL?.replace(/\/+$/, "") ?? null;
}

function normalizePlatformProfile(value: unknown, index: number): PlatformProfile | null {
  const item = (typeof value === "object" && value !== null ? value : {}) as Record<string, unknown>;
  const url = typeof item.url === "string" ? item.url.trim() : "";

  if (!url) {
    return null;
  }

  return {
    id: index + 1,
    serverId: typeof item.id === "number" || typeof item.id === "string" ? item.id : null,
    platform: typeof item.platform === "string" ? item.platform : "",
    url,
    label: typeof item.label === "string" ? item.label : "",
  };
}

function normalizeMePayload(payload: unknown) {
  const record = (typeof payload === "object" && payload !== null ? payload : {}) as Record<string, unknown>;
  const userRecord = (typeof record.user === "object" && record.user !== null ? record.user : record) as Record<string, unknown>;

  return {
    name: typeof userRecord.name === "string" ? userRecord.name : "",
    email: typeof userRecord.email === "string" ? userRecord.email : "",
    bio: typeof userRecord.bio === "string" ? userRecord.bio : "",
    website: typeof userRecord.website === "string" ? userRecord.website : "",
  };
}

function normalizePlatformCatalog(payload: unknown) {
  const record = (typeof payload === "object" && payload !== null ? payload : {}) as Record<string, unknown>;
  const data = Array.isArray(record.data) ? record.data : [];

  return data
    .map((item) => {
      const candidate = (typeof item === "object" && item !== null ? item : {}) as Record<string, unknown>;
      const key = typeof candidate.key === "string" ? candidate.key.trim() : "";
      const label = typeof candidate.label === "string" ? candidate.label.trim() : key;

      if (!key || !label) {
        return null;
      }

      return { key, label };
    })
    .filter((item): item is PlatformCatalogItem => item !== null);
}

function defaultPlatformProfiles(): PlatformProfile[] {
  return [{ id: 1, serverId: null, platform: "", url: "", label: "" }];
}

function normalizeEditablePlatformProfiles(items: PlatformProfile[]) {
  return items
    .map((item, index) => ({
      id: item.id,
      serverId: item.serverId,
      platform: item.platform.trim(),
      url: item.url.trim(),
      label: item.label.trim(),
      position: index + 1,
    }))
    .filter((item) => item.url);
}

function buildPlatformSignature(items: Array<{ platform: string; url: string; label: string; position: number }>) {
  return JSON.stringify(items.map((item) => ({
    platform: item.platform,
    url: item.url,
    label: item.label,
    position: item.position,
  })));
}

export function DashboardSettingsPage({ user }: { user: SessionUser }) {
  const { theme, locale, setTheme, setLocale } = usePreferences();
  const isDark = theme === "dark";
  const [activeSection, setActiveSection] = useState<Section>("profile");
  const [savedSection, setSavedSection] = useState<Section | null>(null);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);
  const [isSavingSection, setIsSavingSection] = useState<Section | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const [profileForm, setProfileForm] = useState({
    name: user.name,
    email: user.email,
    bio: "",
    website: "",
  });

  const [passwordForm, setPasswordForm] = useState({
    current: "",
    next: "",
    confirm: "",
  });
  const [platformProfiles, setPlatformProfiles] = useState<PlatformProfile[]>(defaultPlatformProfiles);
  const [initialPlatformProfiles, setInitialPlatformProfiles] = useState<PlatformProfile[]>([]);
  const [platformCatalog, setPlatformCatalog] = useState<PlatformCatalogItem[]>([]);
  const hasPlatformLinksAccess = user.role === "admin"
    || user.role === "event_organizer"
    || user.artist_profile?.is_artist === true
    || user.artist_profile?.is_event_organizer === true
    || canManageArtistPanel(user);

  const [notifForm, setNotifForm] = useState({
    newFollower: true,
    newComment: true,
    trackSold: true,
    ticketSold: true,
    newsletter: false,
  });

  const copy = locale === "fr"
      ? {
        back: "Tableau de bord",
        label: "Compte",
        title: "Paramètres",
        sub: "Gérez votre profil, vos liens plateformes, votre sécurité et vos préférences.",
        sections: {
          profile: "Profil",
          password: "Mot de passe",
          platforms: "Plateformes",
          notifications: "Notifications",
          privacy: "Confidentialité",
        } satisfies Record<Section, string>,
        profileTitle: "Informations du profil",
        name: "Nom d'affichage",
        email: "Adresse e-mail",
        bio: "Bio",
        bioPlaceholder: "Quelques mots sur vous...",
        website: "Site web",
        platformsTitle: "Profils plateformes",
        platformsSub: "Ajoutez les liens officiels à afficher sur votre page artiste et vos smart links.",
        platformLabel: "Plateforme",
        platformUrl: "URL du profil",
        platformCta: "Label bouton",
        addPlatform: "Ajouter un profil",
        removePlatform: "Retirer",
        save: "Enregistrer",
        saving: "Enregistrement...",
        saved: "Enregistre !",
        passwordTitle: "Changer le mot de passe",
        currentPwd: "Mot de passe actuel",
        newPwd: "Nouveau mot de passe",
        confirmPwd: "Confirmer le mot de passe",
        notifTitle: "Préférences de notification",
        notifs: [
          { key: "newsletter", label: "Newsletter mensuelle" },
        ],
        privacyTitle: "Confidentialité & données",
        privacyItems: [
          { label: "Thème de l'interface", description: "Apparence de l'application" },
          { label: "Langue", description: "Langue d'affichage" },
        ],
        dark: "Sombre",
        light: "Clair",
        fr: "Français",
        en: "English",
        deleteAccount: "Supprimer mon compte",
        deleteWarning: "Cette action est irréversible. Toutes vos données seront supprimées.",
      }
    : {
        back: "Dashboard",
        label: "Account",
        title: "Settings",
        sub: "Manage your profile, platform links, security, and preferences.",
        sections: {
          profile: "Profile",
          password: "Password",
          platforms: "Platforms",
          notifications: "Notifications",
          privacy: "Privacy",
        } satisfies Record<Section, string>,
        profileTitle: "Profile information",
        name: "Display name",
        email: "Email address",
        bio: "Bio",
        bioPlaceholder: "A few words about yourself...",
        website: "Website",
        platformsTitle: "Platform profiles",
        platformsSub: "Add the official links shown on your artist page and smart links.",
        platformLabel: "Platform",
        platformUrl: "Profile URL",
        platformCta: "Button label",
        addPlatform: "Add profile",
        removePlatform: "Remove",
        save: "Save changes",
        saving: "Saving...",
        saved: "Saved!",
        passwordTitle: "Change password",
        currentPwd: "Current password",
        newPwd: "New password",
        confirmPwd: "Confirm new password",
        notifTitle: "Notification preferences",
        notifs: [
          { key: "newsletter", label: "Monthly newsletter" },
        ],
        privacyTitle: "Privacy & data",
        privacyItems: [
          { label: "Interface theme", description: "Application appearance" },
          { label: "Language", description: "Display language" },
        ],
        dark: "Dark",
        light: "Light",
        fr: "Français",
        en: "English",
        deleteAccount: "Delete my account",
        deleteWarning: "This action is irreversible. All your data will be permanently removed.",
      };

  const card = isDark
    ? "rounded-[1.75rem] border border-white/10 bg-zinc-950/85 p-5 sm:p-6 md:p-8"
    : "rounded-[1.75rem] border border-stone-200 bg-white p-5 sm:p-6 md:p-8";

  const inputClass = isDark
    ? "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-zinc-600 outline-none transition focus:border-white/30"
    : "w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-950 placeholder-stone-400 outline-none transition focus:border-stone-400";

  const labelClass = isDark
    ? "mb-1.5 block text-xs font-semibold uppercase tracking-[0.15em] text-zinc-400"
    : "mb-1.5 block text-xs font-semibold uppercase tracking-[0.15em] text-stone-500";

  const subLabel = isDark
    ? "text-xs uppercase tracking-[0.18em] text-zinc-500"
    : "text-xs uppercase tracking-[0.18em] text-stone-400";

  const muted = isDark ? "text-zinc-400" : "text-stone-500";
  const mutedSm = isDark ? "text-zinc-500" : "text-stone-400";

  const sections: Section[] = hasPlatformLinksAccess
    ? ["profile", "password", "platforms", "notifications", "privacy"]
    : ["profile", "password", "notifications", "privacy"];

  const applyProfilePayload = (nextProfile: ReturnType<typeof normalizeMePayload>) => {
    setProfileForm({
      name: nextProfile.name || user.name,
      email: nextProfile.email || user.email,
      bio: nextProfile.bio,
      website: nextProfile.website,
    });
  };

  const applyPlatformProfiles = (nextProfiles: PlatformProfile[]) => {
    const normalized = nextProfiles.length > 0 ? nextProfiles : defaultPlatformProfiles();
    setPlatformProfiles(normalized);
    setInitialPlatformProfiles(nextProfiles);
  };

  const fetchProfile = async (signal?: AbortSignal) => {
    const token = getBackendAuthToken();
    const apiBaseUrl = getApiBaseUrl();

    if (!token || !apiBaseUrl) {
      throw new Error(locale === "fr" ? "Session introuvable." : "Authenticated session not found.");
    }

    const response = await listenerFetch(`${apiBaseUrl}/me`, {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      signal,
    });

    if (response.status === 401) {
      await handleUnauthenticated();
      throw new Error(locale === "fr" ? "Session expirée." : "Session expired.");
    }

    if (!response.ok) {
      throw new Error(locale === "fr" ? "Impossible de charger votre profil." : "Unable to load your profile.");
    }

    const payload = await response.json();
    return normalizeMePayload(payload);
  };

  const fetchPlatformProfiles = async (signal?: AbortSignal) => {
    const token = getBackendAuthToken();
    const apiBaseUrl = getApiBaseUrl();

    if (!token || !apiBaseUrl) {
      throw new Error(locale === "fr" ? "Session introuvable." : "Authenticated session not found.");
    }

    const response = await listenerFetch(`${apiBaseUrl}/me/platform-links`, {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      signal,
    });

    if (response.status === 401) {
      await handleUnauthenticated();
      throw new Error(locale === "fr" ? "Session expirée." : "Session expired.");
    }

    if (!response.ok) {
      throw new Error(locale === "fr" ? "Impossible de charger vos liens plateformes." : "Unable to load your platform links.");
    }

    const payload = await response.json();
    const record = (typeof payload === "object" && payload !== null ? payload : {}) as Record<string, unknown>;
    const data = Array.isArray(record.data) ? record.data : [];

    return data
      .map((item, index) => normalizePlatformProfile(item, index))
      .filter((item): item is PlatformProfile => item !== null);
  };

  const fetchPlatformCatalog = async (signal?: AbortSignal) => {
    const apiBaseUrl = getApiBaseUrl();

    if (!apiBaseUrl) {
      throw new Error(locale === "fr" ? "Configuration API manquante." : "Missing API configuration.");
    }

    const response = await listenerFetch(`${apiBaseUrl}/platforms`, {
      headers: {
        Accept: "application/json",
      },
      signal,
    });

    if (!response.ok) {
      throw new Error(locale === "fr" ? "Impossible de charger le catalogue plateformes." : "Unable to load platform catalog.");
    }

    return normalizePlatformCatalog(await response.json());
  };

  useEffect(() => {
    if (!hasPlatformLinksAccess && activeSection === "platforms") {
      setActiveSection("profile");
    }
  }, [activeSection, hasPlatformLinksAccess]);

  useEffect(() => {
    const token = getBackendAuthToken();
    const apiBaseUrl = getApiBaseUrl();

    if (!token || !apiBaseUrl) {
      setIsLoadingProfile(false);
      return;
    }

    const controller = new AbortController();

    void (async () => {
      try {
        const [nextProfile, nextPlatformProfiles, nextPlatformCatalog] = await Promise.all([
          fetchProfile(controller.signal),
          hasPlatformLinksAccess ? fetchPlatformProfiles(controller.signal) : Promise.resolve<PlatformProfile[]>([]),
          hasPlatformLinksAccess ? fetchPlatformCatalog(controller.signal) : Promise.resolve<PlatformCatalogItem[]>([]),
        ]);
        applyProfilePayload(nextProfile);
        if (hasPlatformLinksAccess) {
          applyPlatformProfiles(nextPlatformProfiles);
        }
        setPlatformCatalog(nextPlatformCatalog);
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }

        setFormError(error instanceof Error ? error.message : (locale === "fr" ? "Impossible de charger votre profil." : "Unable to load your profile."));
      } finally {
        setIsLoadingProfile(false);
      }
    })();

    return () => controller.abort();
  }, [hasPlatformLinksAccess, locale, user.email, user.name]);

  function markSaved(section: Section) {
    setSavedSection(section);
    window.setTimeout(() => setSavedSection((current) => (current === section ? null : current)), 2500);
  }

  async function saveSettings(section: "profile" | "platforms") {
    const token = getBackendAuthToken();
    const apiBaseUrl = getApiBaseUrl();

    if (!token || !apiBaseUrl) {
      setFormError(locale === "fr" ? "Session introuvable." : "Authenticated session not found.");
      return;
    }

    setFormError(null);
    setIsSavingSection(section);

    try {
      const payload = section === "profile"
        ? {
            name: profileForm.name.trim(),
            email: profileForm.email.trim(),
            bio: profileForm.bio.trim(),
            website: profileForm.website.trim(),
          }
        : null;

      if (section === "profile") {
        const response = await listenerFetch(`${apiBaseUrl}/me`, {
          method: "PUT",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        });

        if (response.status === 401) {
          await handleUnauthenticated();
          return;
        }

        const responsePayload = await response.json().catch(() => null) as { message?: string; error?: string } | null;

        if (!response.ok) {
          throw new Error(
            responsePayload?.message
            || responsePayload?.error
            || (locale === "fr" ? "Enregistrement impossible." : "Unable to save settings."),
          );
        }
      }

      if (section === "platforms") {
        if (!hasPlatformLinksAccess) {
          throw new Error(locale === "fr" ? "Acces refuse a cette section." : "Access denied for this section.");
        }

        const currentItems = normalizeEditablePlatformProfiles(platformProfiles);
        const initialItems = normalizeEditablePlatformProfiles(initialPlatformProfiles);
        const currentServerIds = new Set(currentItems.map((item) => item.serverId).filter((value): value is number | string => value !== null));
        const itemsToDelete = initialItems.filter((item) => item.serverId !== null && !currentServerIds.has(item.serverId));

        for (const item of itemsToDelete) {
          const response = await listenerFetch(`${apiBaseUrl}/me/platform-links/${item.serverId}`, {
            method: "DELETE",
            headers: {
              Accept: "application/json",
              Authorization: `Bearer ${token}`,
            },
          });

          if (response.status === 401) {
            await handleUnauthenticated();
            return;
          }

          if (!response.ok) {
            const responsePayload = await response.json().catch(() => null) as { message?: string; error?: string } | null;
            throw new Error(
              responsePayload?.message
              || responsePayload?.error
              || (locale === "fr" ? "Suppression impossible." : "Unable to delete platform link."),
            );
          }
        }

        for (const item of currentItems) {
          const detectedPlatform = await detectPlatform(item.url);

          if (!detectedPlatform.ok) {
            throw new Error(
              locale === "fr"
                ? `Detection impossible pour ${item.url}.`
                : `Unable to detect platform for ${item.url}.`,
            );
          }

          const requestBody = {
            platform: detectedPlatform.platform,
            url: item.url,
            label: item.label || detectedPlatform.label,
            position: item.position,
            is_featured: true,
            is_active: true,
          };

          const response = await listenerFetch(
            item.serverId !== null
              ? `${apiBaseUrl}/me/platform-links/${item.serverId}`
              : `${apiBaseUrl}/me/platform-links`,
            {
              method: item.serverId !== null ? "PUT" : "POST",
              headers: {
                Accept: "application/json",
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify(requestBody),
            },
          );

          if (response.status === 401) {
            await handleUnauthenticated();
            return;
          }

          const responsePayload = await response.json().catch(() => null) as { message?: string; error?: string } | null;

          if (!response.ok) {
            throw new Error(
              responsePayload?.message
              || responsePayload?.error
              || (locale === "fr" ? "Enregistrement impossible." : "Unable to save platform link."),
            );
          }
        }
      }

      const nextProfile = await fetchProfile();
      applyProfilePayload(nextProfile);

      if (section === "profile") {
        const nameMatches = nextProfile.name.trim() === profileForm.name.trim();
        const emailMatches = nextProfile.email.trim() === profileForm.email.trim();
        const bioMatches = nextProfile.bio.trim() === profileForm.bio.trim();
        const websiteMatches = nextProfile.website.trim() === profileForm.website.trim();

        if (!nameMatches || !emailMatches || !bioMatches || !websiteMatches) {
          throw new Error(locale === "fr" ? "Le profil n'a pas ete confirme par le serveur." : "Profile changes were not confirmed by the server.");
        }
      }

      if (section === "platforms") {
        const nextPlatformProfiles = await fetchPlatformProfiles();
        applyPlatformProfiles(nextPlatformProfiles);

        const expectedSignature = buildPlatformSignature(normalizeEditablePlatformProfiles(platformProfiles));
        const actualSignature = buildPlatformSignature(normalizeEditablePlatformProfiles(nextPlatformProfiles));

        if (expectedSignature !== actualSignature) {
          throw new Error(locale === "fr" ? "Les liens plateformes n'ont pas ete confirmés par le serveur." : "Platform links were not confirmed by the server.");
        }
      }

      markSaved(section);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : (locale === "fr" ? "Enregistrement impossible." : "Unable to save settings."));
    } finally {
      setIsSavingSection(null);
    }
  }

  function handleProfileSave(e: React.FormEvent) {
    e.preventDefault();
    void saveSettings("profile");
  }

  function handlePlatformsSave(e: React.FormEvent) {
    e.preventDefault();
    void saveSettings("platforms");
  }

  return (
    <DashboardShell user={user}>
      <div className="mx-auto max-w-3xl space-y-6">

          {/* Back */}
          <BackLink href="/dashboard" label={copy.back} isDark={isDark} />

          {/* Header */}
          <div className={card}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className={`text-xs uppercase tracking-[0.2em] ${mutedSm}`}>{copy.label}</p>
                <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">{copy.title}</h1>
                <p className={`mt-2 text-sm ${muted}`}>{copy.sub}</p>
                <p className={`mt-3 text-xs ${mutedSm}`}>@{user.name} · {user.role}</p>
              </div>
              <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border text-lg font-black ${isDark ? "border-white/15 bg-white/8 text-zinc-300" : "border-stone-300 bg-stone-100 text-stone-700"}`}>
                {user.name.slice(0, 2).toUpperCase()}
              </div>
            </div>
          </div>

          {/* Section tabs */}
          <ApplePillSwitch
            value={activeSection}
            onChange={setActiveSection}
            isDark={isDark}
            ariaLabel={locale === "fr" ? "Sections des paramètres" : "Settings sections"}
            className="w-full overflow-x-auto"
            options={sections.map((section) => ({
              value: section,
              label: copy.sections[section],
            }))}
          />

          {/* Profile */}
          {activeSection === "profile" && (
            <form onSubmit={handleProfileSave} className={`${card} space-y-5`}>
              <div>
                <p className={subLabel}>Profile</p>
                <h2 className="mt-2 text-xl font-black tracking-tight">{copy.profileTitle}</h2>
              </div>

              {formError ? (
                <div className={isDark ? "rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-200" : "rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700"}>
                  {formError}
                </div>
              ) : null}

              <div>
                <label className={labelClass}>{copy.name}</label>
                <input type="text" value={profileForm.name} onChange={(e) => setProfileForm((f) => ({ ...f, name: e.target.value }))} className={inputClass} disabled={isLoadingProfile} />
              </div>
              <div>
                <label className={labelClass}>{copy.email}</label>
                <input type="email" value={profileForm.email} onChange={(e) => setProfileForm((f) => ({ ...f, email: e.target.value }))} className={inputClass} disabled={isLoadingProfile} />
              </div>
              <div>
                <label className={labelClass}>{copy.bio}</label>
                <textarea rows={3} value={profileForm.bio} onChange={(e) => setProfileForm((f) => ({ ...f, bio: e.target.value }))} placeholder={copy.bioPlaceholder} className={`${inputClass} resize-none`} disabled={isLoadingProfile} />
              </div>
              <div>
                <label className={labelClass}>{copy.website}</label>
                <input type="url" value={profileForm.website} onChange={(e) => setProfileForm((f) => ({ ...f, website: e.target.value }))} placeholder="https://" className={inputClass} disabled={isLoadingProfile} />
              </div>

              <button
                type="submit"
                disabled={isLoadingProfile || isSavingSection === "profile"}
                className={isDark
                  ? "flex w-full items-center justify-center gap-2 rounded-xl bg-white py-3 text-sm font-semibold text-black transition hover:bg-zinc-200 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
                  : "flex w-full items-center justify-center gap-2 rounded-xl bg-stone-950 py-3 text-sm font-semibold text-white transition hover:bg-stone-800 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"}
              >
                {isSavingSection === "profile" ? (
                  <>
                    <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2" />
                      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                    {copy.saving}
                  </>
                ) : savedSection === "profile" ? copy.saved : copy.save}
              </button>
            </form>
          )}

          {/* Password */}
          {activeSection === "password" && (
            <form onSubmit={(event) => event.preventDefault()} className={`${card} space-y-5`}>
              <div>
                <p className={subLabel}>Security</p>
                <h2 className="mt-2 text-xl font-black tracking-tight">{copy.passwordTitle}</h2>
              </div>

              <div>
                <label className={labelClass}>{copy.currentPwd}</label>
                <input type="password" value={passwordForm.current} onChange={(e) => setPasswordForm((f) => ({ ...f, current: e.target.value }))} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>{copy.newPwd}</label>
                <input type="password" value={passwordForm.next} onChange={(e) => setPasswordForm((f) => ({ ...f, next: e.target.value }))} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>{copy.confirmPwd}</label>
                <input type="password" value={passwordForm.confirm} onChange={(e) => setPasswordForm((f) => ({ ...f, confirm: e.target.value }))} className={inputClass} />
              </div>

              <button
                type="submit"
                className={isDark
                  ? "w-full rounded-xl bg-white py-3 text-sm font-semibold text-black transition hover:bg-zinc-200 active:scale-95"
                  : "w-full rounded-xl bg-stone-950 py-3 text-sm font-semibold text-white transition hover:bg-stone-800 active:scale-95"}
              >
                {copy.save}
              </button>
            </form>
          )}

          {activeSection === "platforms" && (
            <form onSubmit={handlePlatformsSave} className={`${card} space-y-5`}>
              <div>
                <p className={subLabel}>{copy.sections.platforms}</p>
                <h2 className="mt-2 text-xl font-black tracking-tight">{copy.platformsTitle}</h2>
                <p className={`mt-2 text-sm ${muted}`}>{copy.platformsSub}</p>
              </div>

              {formError ? (
                <div className={isDark ? "rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-200" : "rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700"}>
                  {formError}
                </div>
              ) : null}

              <div className="space-y-4">
                {platformProfiles.map((item, index) => (
                  <div key={item.id} className={isDark ? "rounded-[1.25rem] border border-white/10 bg-black/35 p-4" : "rounded-[1.25rem] border border-stone-200 bg-stone-50 p-4"}>
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <p className={subLabel}>{copy.platformLabel} #{index + 1}</p>
                      <button
                        type="button"
                        onClick={() => setPlatformProfiles((current) => current.filter((profile) => profile.id !== item.id))}
                        disabled={platformProfiles.length === 1}
                        className={isDark ? "rounded-full border border-red-500/20 bg-red-500/10 px-3 py-1.5 text-xs font-semibold text-red-300 transition hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-50" : "rounded-full border border-red-300 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"}
                      >
                        {copy.removePlatform}
                      </button>
                    </div>

                    <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-[11rem_minmax(0,1fr)_12rem]">
                      <label className="min-w-0">
                        <span className={labelClass}>{copy.platformLabel}</span>
                        <input
                          type="text"
                          list={`dashboard-platforms-${index}`}
                          value={item.platform}
                          onChange={(event) => setPlatformProfiles((current) => current.map((profile) => profile.id === item.id ? { ...profile, platform: event.target.value } : profile))}
                          className={inputClass}
                          placeholder="Spotify"
                          disabled={isLoadingProfile || isSavingSection === "platforms"}
                        />
                        <datalist id={`dashboard-platforms-${index}`}>
                          {platformCatalog.map((platform) => <option key={platform.key} value={platform.key} label={platform.label} />)}
                        </datalist>
                      </label>

                      <label className="min-w-0">
                        <span className={labelClass}>{copy.platformUrl}</span>
                        <input
                          type="url"
                          value={item.url}
                          onChange={(event) => setPlatformProfiles((current) => current.map((profile) => profile.id === item.id ? { ...profile, url: event.target.value } : profile))}
                          className={inputClass}
                          placeholder="https://..."
                          disabled={isLoadingProfile || isSavingSection === "platforms"}
                        />
                      </label>

                      <label className="min-w-0 lg:col-span-2 xl:col-span-1">
                        <span className={labelClass}>{copy.platformCta}</span>
                        <input
                          type="text"
                          value={item.label}
                          onChange={(event) => setPlatformProfiles((current) => current.map((profile) => profile.id === item.id ? { ...profile, label: event.target.value } : profile))}
                          className={inputClass}
                          placeholder={locale === "fr" ? "Écouter sur Spotify" : "Listen on Spotify"}
                          disabled={isLoadingProfile || isSavingSection === "platforms"}
                        />
                      </label>
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setPlatformProfiles((current) => [...current, { id: Date.now(), serverId: null, platform: "", url: "", label: "" }])}
                disabled={isLoadingProfile}
                className={isDark ? "w-full rounded-xl border border-white/10 bg-white/5 py-3 text-sm font-semibold text-white transition hover:bg-white/10" : "w-full rounded-xl border border-stone-300 bg-white py-3 text-sm font-semibold text-stone-900 transition hover:bg-stone-100"}
              >
                {copy.addPlatform}
              </button>

              <button
                type="submit"
                disabled={isLoadingProfile || isSavingSection === "platforms"}
                className={isDark
                  ? "flex w-full items-center justify-center gap-2 rounded-xl bg-white py-3 text-sm font-semibold text-black transition hover:bg-zinc-200 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
                  : "flex w-full items-center justify-center gap-2 rounded-xl bg-stone-950 py-3 text-sm font-semibold text-white transition hover:bg-stone-800 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"}
              >
                {isSavingSection === "platforms" ? (
                  <>
                    <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2" />
                      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                    {copy.saving}
                  </>
                ) : savedSection === "platforms" ? copy.saved : copy.save}
              </button>
            </form>
          )}

          {/* Notifications */}
          {activeSection === "notifications" && (
            <form onSubmit={(event) => event.preventDefault()} className={`${card} space-y-5`}>
              <div>
                <p className={subLabel}>Notifications</p>
                <h2 className="mt-2 text-xl font-black tracking-tight">{copy.notifTitle}</h2>
              </div>

              <div className="space-y-3">
                {copy.notifs.map(({ key, label }) => (
                  <label key={key} className="flex cursor-pointer items-center justify-between gap-4">
                    <span className={`text-sm ${muted}`}>{label}</span>
                    <AppleToggleSwitch
                      checked={Boolean(notifForm[key as keyof typeof notifForm])}
                      onChange={() => setNotifForm((f) => ({ ...f, [key]: !f[key as keyof typeof notifForm] }))}
                      isDark={isDark}
                      ariaLabel={label}
                    />
                  </label>
                ))}
              </div>

              <button
                type="submit"
                className={isDark
                  ? "w-full rounded-xl bg-white py-3 text-sm font-semibold text-black transition hover:bg-zinc-200 active:scale-95"
                  : "w-full rounded-xl bg-stone-950 py-3 text-sm font-semibold text-white transition hover:bg-stone-800 active:scale-95"}
              >
                {copy.save}
              </button>
            </form>
          )}

          {/* Privacy */}
          {activeSection === "privacy" && (
            <div className={`${card} space-y-6`}>
              <div>
                <p className={subLabel}>Privacy</p>
                <h2 className="mt-2 text-xl font-black tracking-tight">{copy.privacyTitle}</h2>
              </div>

              {/* Theme toggle */}
              <div className={`flex flex-col gap-4 rounded-2xl ${isDark ? "border border-white/10 bg-black/35 p-4" : "border border-stone-200 bg-stone-50 p-4"} sm:flex-row sm:items-center sm:justify-between`}>
                <div>
                  <p className="text-sm font-semibold">{copy.privacyItems[0].label}</p>
                  <p className={`text-xs ${mutedSm}`}>{copy.privacyItems[0].description}</p>
                </div>
                <ApplePillSwitch
                  value={theme}
                  onChange={setTheme}
                  isDark={isDark}
                  ariaLabel={copy.privacyItems[0].label}
                  className="min-w-[118px]"
                  options={[
                    { value: "light", label: copy.light },
                    { value: "dark", label: copy.dark },
                  ]}
                />
              </div>

              {/* Locale toggle */}
              <div className={`flex flex-col gap-4 rounded-2xl ${isDark ? "border border-white/10 bg-black/35 p-4" : "border border-stone-200 bg-stone-50 p-4"} sm:flex-row sm:items-center sm:justify-between`}>
                <div>
                  <p className="text-sm font-semibold">{copy.privacyItems[1].label}</p>
                  <p className={`text-xs ${mutedSm}`}>{copy.privacyItems[1].description}</p>
                </div>
                <ApplePillSwitch
                  value={locale}
                  onChange={setLocale}
                  isDark={isDark}
                  ariaLabel={copy.privacyItems[1].label}
                  className="min-w-[96px]"
                  options={[
                    { value: "fr", label: copy.fr },
                    { value: "en", label: copy.en },
                  ]}
                />
              </div>

              {/* Danger zone */}
              <div className={`rounded-2xl border p-4 ${isDark ? "border-red-500/20 bg-red-500/5" : "border-red-200 bg-red-50"}`}>
                <p className={`text-xs font-semibold uppercase tracking-[0.15em] ${isDark ? "text-red-400" : "text-red-600"}`}>Danger zone</p>
                <p className={`mt-2 text-sm ${isDark ? "text-red-300" : "text-red-700"}`}>{copy.deleteWarning}</p>
                <button
                  type="button"
                  className={`mt-4 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${isDark ? "border-red-500/30 text-red-400 hover:bg-red-500/10" : "border-red-300 text-red-600 hover:bg-red-100"}`}
                >
                  {copy.deleteAccount}
                </button>
              </div>
            </div>
          )}

      </div>
    </DashboardShell>
  );
}
