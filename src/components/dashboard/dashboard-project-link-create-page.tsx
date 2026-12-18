"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { BackLink } from "@/components/ui/back-link";
import { usePreferences } from "@/components/ui/preferences-provider";
import { type SessionUser } from "@/lib/auth-constants";
import { createManagedProject, fetchManagedProjects, publishManagedProject, updateManagedProject } from "@/lib/api/dashboard-pages";

type ProjectLinkRow = {
  id: number;
  platform: string;
  platformMode: "preset" | "other";
  customPlatformName: string;
  url: string;
  isPrimary: boolean;
};

type DraftStatus = "draft" | "scheduled";

type StoredProjectDraft = {
  id: string;
  title: string;
  slug: string;
  type: string;
  description: string;
  status: DraftStatus;
  publishAt: string | null;
  coverDataUrl: string | null;
  coverPath: string;
  themeMode: string;
  links: ProjectLinkRow[];
  savedAt: string;
};

const STORAGE_KEY = "rg-project-link-drafts";
const platformSuggestions = ["Spotify", "Apple Music", "YouTube", "Deezer", "Audiomack", "Boomplay", "SoundCloud"];

function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}

function randomSuffix(length = 5) {
  const alphabet = "abcdefghijklmnopqrstuvwxyz";
  return Array.from({ length }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join("");
}

function readStoredDrafts() {
  if (typeof window === "undefined") {
    return [] as StoredProjectDraft[];
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) as StoredProjectDraft[] : [];
  } catch {
    return [] as StoredProjectDraft[];
  }
}

function writeStoredDrafts(drafts: StoredProjectDraft[]) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(drafts));
}

export function DashboardProjectLinkCreatePage({ user }: { user: SessionUser }) {
  const searchParams = useSearchParams();
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";
  const coverInputRef = useRef<HTMLInputElement | null>(null);
  const templateSlug = searchParams.get("template")?.trim() ?? "";

  const [links, setLinks] = useState<ProjectLinkRow[]>([
    { id: 1, platform: "Spotify", platformMode: "preset", customPlatformName: "", url: "", isPrimary: true },
    { id: 2, platform: "Apple Music", platformMode: "preset", customPlatformName: "", url: "", isPrimary: false },
  ]);
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [type, setType] = useState("album");
  const [description, setDescription] = useState("");
  const [coverDataUrl, setCoverDataUrl] = useState<string | null>(null);
  const [coverFileName, setCoverFileName] = useState<string | null>(null);
  const [coverPath, setCoverPath] = useState("");
  const [publishAt, setPublishAt] = useState("");
  const [themeMode, setThemeMode] = useState("light");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingTemplate, setIsLoadingTemplate] = useState(false);
  const [hasLoadedTemplate, setHasLoadedTemplate] = useState(false);

  useEffect(() => {
    if (editingProjectId || hasLoadedTemplate) {
      return;
    }

    if (!title.trim()) {
      setSlug("");
      return;
    }

    const base = slugify(title);
    setSlug(base ? `${base}-${randomSuffix()}` : randomSuffix());
  }, [editingProjectId, hasLoadedTemplate, title]);

  useEffect(() => {
    if (!templateSlug) {
      setHasLoadedTemplate(true);
      return;
    }

    let cancelled = false;
    setIsLoadingTemplate(true);
    setSubmitError(null);

    fetchManagedProjects()
      .then((projects) => {
        if (cancelled) {
          return;
        }

        const project = projects.find((item) => item.slug === templateSlug);
        if (!project) {
          setSubmitError("Projet introuvable pour modification.");
          setHasLoadedTemplate(true);
          return;
        }

        setEditingProjectId(project.id);
        setTitle(project.title);
        setSlug(project.slug);
        setType(project.type || "album");
        setDescription(project.description || "");
        setCoverDataUrl(project.coverUrl || null);
        setCoverPath(project.coverPath || "");
        setPublishAt(project.releaseDate ? `${project.releaseDate}T12:00` : "");
        setThemeMode(project.themeMode || "light");

        const nextLinks = project.links.length
          ? project.links.map((link, index) => {
            const normalizedPlatform = platformSuggestions.find((item) => item.toLowerCase() === link.platform.toLowerCase());
            return {
              id: Number(link.id) || Date.now() + index,
              platform: normalizedPlatform ?? "",
              platformMode: normalizedPlatform ? "preset" as const : "other" as const,
              customPlatformName: normalizedPlatform ? "" : link.platform,
              url: link.url,
              isPrimary: link.isFeatured || project.primaryCtaPlatform.toLowerCase() === link.platform.toLowerCase(),
            };
          })
          : [{ id: 1, platform: "Spotify", platformMode: "preset" as const, customPlatformName: "", url: "", isPrimary: true }];

        setLinks(nextLinks.some((item) => item.isPrimary)
          ? nextLinks
          : nextLinks.map((item, index) => ({ ...item, isPrimary: index === 0 })));
        setHasLoadedTemplate(true);
      })
      .catch((error) => {
        if (!cancelled) {
          setSubmitError(error instanceof Error ? error.message : "Unable to load project template.");
          setHasLoadedTemplate(true);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoadingTemplate(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [templateSlug]);

  const copy = locale === "fr"
    ? {
        back: "Smart links",
        label: "Nouveau smart link",
        title: "Créer une page de liens",
        sub: "Slug auto, upload image, brouillon et publication différée réellement persistés en local tant que l'endpoint de création n'est pas encore branché.",
        basics: "Informations de la page",
        titleLabel: "Titre",
        slugLabel: "Slug public",
        typeLabel: "Type",
        coverLabel: "Visuel de couverture",
        coverPathLabel: "Cover path stocké",
        descLabel: "Description courte",
        themeLabel: "Thème",
        linksTitle: "Liens à regrouper",
        platformLabel: "Plateforme",
        urlLabel: "URL",
        primaryLabel: "Principal",
        otherPlatform: "Autre",
        customPlatformLabel: "Nom de la plateforme",
        addLink: "Ajouter un lien",
        removeLink: "Retirer",
        publish: "Publier plus tard",
        save: "Enregistrer le brouillon",
        preview: "Aperçu",
        previewUrlTitle: "URL publique",
        previewUrlBody: "Prévisualisation en direct de la page selon tes saisies.",
        uploadCover: "Uploader une image",
        scheduleLabel: "Date de publication",
        savedDraft: "Brouillon enregistré localement.",
        scheduledDraft: "Publication différée enregistrée localement.",
        previewEmpty: "L'aperçu se met à jour au fil de tes saisies.",
        created: "Projet créé via l'API.",
        published: "Projet publié via l'API.",
        updated: "Projet mis à jour via l'API.",
        loadingTemplate: "Chargement du projet...",
      }
    : {
        back: "Smart links",
        label: "New smart link",
        title: "Create a link page",
        sub: "Auto slug, image upload, working draft save, and scheduled publish stored locally until the creation endpoint is wired.",
        basics: "Page basics",
        titleLabel: "Title",
        slugLabel: "Public slug",
        typeLabel: "Type",
        coverLabel: "Cover artwork",
        coverPathLabel: "Stored cover path",
        descLabel: "Short description",
        themeLabel: "Theme",
        linksTitle: "Links to aggregate",
        platformLabel: "Platform",
        urlLabel: "URL",
        primaryLabel: "Primary",
        otherPlatform: "Other",
        customPlatformLabel: "Platform name",
        addLink: "Add link",
        removeLink: "Remove",
        publish: "Publish later",
        save: "Save draft",
        preview: "Preview",
        previewUrlTitle: "Public URL",
        previewUrlBody: "Live preview driven by your current inputs.",
        uploadCover: "Upload image",
        scheduleLabel: "Publish date",
        savedDraft: "Draft saved locally.",
        scheduledDraft: "Scheduled publish saved locally.",
        previewEmpty: "The preview updates as you type.",
        created: "Project created through the API.",
        published: "Project published through the API.",
        updated: "Project updated through the API.",
        loadingTemplate: "Loading project...",
      };

  const card = isDark
    ? "rounded-[1.75rem] border border-white/10 bg-zinc-950/85 p-5 sm:p-6 md:p-8"
    : "rounded-[1.75rem] border border-stone-200 bg-white p-5 sm:p-6 md:p-8";
  const innerCard = isDark
    ? "rounded-[1.25rem] border border-white/10 bg-black/35 p-4"
    : "rounded-[1.25rem] border border-stone-200 bg-stone-50 p-4";
  const input = isDark
    ? "mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-zinc-600 outline-none transition focus:border-white/30"
    : "mt-2 w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-950 placeholder-stone-400 outline-none transition focus:border-stone-400";
  const subLabel = isDark ? "text-xs uppercase tracking-[0.18em] text-zinc-500" : "text-xs uppercase tracking-[0.18em] text-stone-400";
  const muted = isDark ? "text-zinc-400" : "text-stone-500";

  const publicUrl = useMemo(
    () => `/smart-link/${user.username || user.name.toLowerCase().replace(/\s+/g, "")}/projects/${slug || "nouveau-projet"}`,
    [slug, user.name, user.username],
  );

  function persistDraft(status: DraftStatus) {
    const nextDraft: StoredProjectDraft = {
      id: slug || randomSuffix(8),
      title,
      slug,
      type,
      description,
      status,
      publishAt: status === "scheduled" ? publishAt || null : null,
      coverDataUrl,
      coverPath,
      themeMode,
      links,
      savedAt: new Date().toISOString(),
    };

    const drafts = readStoredDrafts();
    const filtered = drafts.filter((item) => item.id !== nextDraft.id);
    writeStoredDrafts([nextDraft, ...filtered]);
    setStatusMessage(status === "scheduled" ? copy.scheduledDraft : copy.savedDraft);
  }

  async function submitProject(status: DraftStatus) {
    setIsSubmitting(true);
    setSubmitError(null);
    setStatusMessage(null);

    try {
      const primaryLink = links.find((item) => item.isPrimary);

      const payload = {
        title,
        slug: slug || undefined,
        coverPath: coverPath || undefined,
        description: description || undefined,
        releaseDate: publishAt ? publishAt.slice(0, 10) : undefined,
        status: "draft" as const,
        isPublished: false,
        primaryCtaPlatform: primaryLink
          ? (primaryLink.platformMode === "other" ? primaryLink.customPlatformName : primaryLink.platform).toLowerCase()
          : undefined,
        themeMode,
        links: links
          .filter((item) => item.url.trim())
          .map((item, index) => ({
            platform: (item.platformMode === "other" ? item.customPlatformName : item.platform) || undefined,
            url: item.url,
            position: index,
            isFeatured: item.isPrimary,
            isActive: true,
          })),
      };

      const savedProject = editingProjectId
        ? await updateManagedProject(editingProjectId, payload)
        : await createManagedProject(payload);

      persistDraft(status);
      if (status === "scheduled" && savedProject.id) {
        await publishManagedProject(savedProject.id);
        setStatusMessage(copy.published);
      } else {
        setStatusMessage(editingProjectId ? copy.updated : copy.created);
      }
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Unable to create project.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <DashboardShell user={user}>
      <div className="space-y-6">
        <BackLink href="/dashboard/projects" label={copy.back} isDark={isDark} />

        <div className={card}>
          <p className={subLabel}>{copy.label}</p>
          <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">{copy.title}</h1>
          <p className={`mt-3 max-w-3xl text-sm leading-7 ${muted}`}>{copy.sub}</p>
          {isLoadingTemplate ? <p className={`mt-3 text-sm ${muted}`}>{copy.loadingTemplate}</p> : null}
        </div>

        <div className="grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_22rem]">
          <div className="space-y-6">
            <div className={card}>
              <p className={subLabel}>{copy.basics}</p>
              <div className="mt-5 grid gap-4 md:grid-cols-2">
                <label>
                  <span className="text-sm font-semibold">{copy.titleLabel}</span>
                  <input className={input} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Kingdom Season" />
                </label>
                <label>
                  <span className="text-sm font-semibold">{copy.slugLabel}</span>
                  <input className={input} value={slug} onChange={(event) => setSlug(slugify(event.target.value))} placeholder="kingdom-season-abcde" />
                </label>
                <label>
                  <span className="text-sm font-semibold">{copy.typeLabel}</span>
                  <select className={input} value={type} onChange={(event) => setType(event.target.value)}>
                    <option value="single">Single</option>
                    <option value="album">Album</option>
                    <option value="ep">EP</option>
                    <option value="podcast">Podcast</option>
                  </select>
                </label>
                <label>
                  <span className="text-sm font-semibold">{copy.scheduleLabel}</span>
                  <input className={input} type="datetime-local" value={publishAt} onChange={(event) => setPublishAt(event.target.value)} />
                </label>
                <label className="md:col-span-2">
                  <span className="text-sm font-semibold">{copy.coverLabel}</span>
                  <button
                    type="button"
                    onClick={() => coverInputRef.current?.click()}
                    className={`${input} flex min-h-32 items-center justify-center border-dashed text-center`}
                  >
                    {coverDataUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={coverDataUrl} alt="Project cover preview" className="max-h-44 w-full rounded-xl object-cover" />
                    ) : (
                      copy.uploadCover
                    )}
                  </button>
                  <input
                    ref={coverInputRef}
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(event) => {
                      const file = event.target.files?.[0] ?? null;
                      if (!file) {
                        return;
                      }
                      setCoverFileName(file.name);
                      const reader = new FileReader();
                      reader.onload = () => setCoverDataUrl(typeof reader.result === "string" ? reader.result : null);
                      reader.readAsDataURL(file);
                    }}
                  />
                  {coverFileName ? <p className={`mt-2 text-xs ${muted}`}>{coverFileName}</p> : null}
                </label>
                <label className="md:col-span-2">
                  <span className="text-sm font-semibold">{copy.coverPathLabel}</span>
                  <input className={input} value={coverPath} onChange={(event) => setCoverPath(event.target.value)} placeholder="smart-links/covers/rap-gospel-summit.jpg" />
                </label>
                <label className="md:col-span-2">
                  <span className="text-sm font-semibold">{copy.descLabel}</span>
                  <textarea className={`${input} min-h-28 resize-y`} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="One link to redirect listeners everywhere this release is live." />
                </label>
                <label>
                  <span className="text-sm font-semibold">{copy.themeLabel}</span>
                  <select className={input} value={themeMode} onChange={(event) => setThemeMode(event.target.value)}>
                    <option value="light">Light</option>
                    <option value="dark">Dark</option>
                  </select>
                </label>
              </div>
            </div>

            <div className={card}>
              <div className="flex items-center justify-between gap-3">
                <p className={subLabel}>{copy.linksTitle}</p>
                <button
                  type="button"
                  onClick={() => setLinks((current) => [...current, { id: Date.now(), platform: "", platformMode: "preset", customPlatformName: "", url: "", isPrimary: false }])}
                  className={isDark ? "rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10" : "rounded-full border border-stone-300 bg-stone-100 px-4 py-2 text-xs font-semibold text-stone-900 hover:bg-stone-200"}
                >
                  {copy.addLink}
                </button>
              </div>

              <div className="mt-5 space-y-4">
                {links.map((link, index) => (
                  <div key={link.id} className={innerCard}>
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <p className={subLabel}>{copy.platformLabel} #{index + 1}</p>
                      <button
                        type="button"
                        onClick={() => setLinks((current) => current.filter((item) => item.id !== link.id))}
                        disabled={links.length === 1}
                        className={isDark ? "rounded-full border border-red-500/20 bg-red-500/10 px-3 py-1.5 text-xs font-semibold text-red-300 transition hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-50" : "rounded-full border border-red-300 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"}
                      >
                        {copy.removeLink}
                      </button>
                    </div>
                    <div className="grid gap-4 md:grid-cols-[11rem_minmax(0,1fr)_auto] md:items-end">
                      <label>
                        <span className="text-sm font-semibold">{copy.platformLabel}</span>
                        <select
                          className={input}
                          value={link.platformMode === "other" ? "__other__" : link.platform}
                          onChange={(event) => setLinks((current) => current.map((item) => item.id === link.id ? {
                            ...item,
                            platformMode: event.target.value === "__other__" ? "other" : "preset",
                            platform: event.target.value === "__other__" ? "" : event.target.value,
                          } : item))}
                        >
                          {platformSuggestions.map((item) => <option key={item} value={item}>{item}</option>)}
                          <option value="__other__">{copy.otherPlatform}</option>
                        </select>
                        {link.platformMode === "other" ? (
                          <input
                            className={input}
                            value={link.customPlatformName}
                            placeholder={copy.customPlatformLabel}
                            onChange={(event) => setLinks((current) => current.map((item) => item.id === link.id ? { ...item, customPlatformName: event.target.value } : item))}
                          />
                        ) : null}
                      </label>
                      <label>
                        <span className="text-sm font-semibold">{copy.urlLabel}</span>
                        <input
                          className={input}
                          value={link.url}
                          placeholder="https://open.spotify.com/..."
                          onChange={(event) => setLinks((current) => current.map((item) => item.id === link.id ? { ...item, url: event.target.value } : item))}
                        />
                      </label>
                      <label className="flex items-end">
                        <span className="inline-flex items-center gap-2 whitespace-nowrap text-sm font-semibold">
                          <button
                            type="button"
                            role="switch"
                            aria-checked={link.isPrimary}
                            onClick={() => setLinks((current) => current.map((item) => ({
                              ...item,
                              isPrimary: item.id === link.id ? !link.isPrimary : false,
                            })))}
                            className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition ${
                              link.isPrimary
                                ? (isDark ? "border-brand-400 bg-brand-500 shadow-[0_0_0_3px_rgba(236,72,153,0.18)]" : "border-brand-600 bg-brand-600 shadow-[0_0_0_3px_rgba(236,72,153,0.14)]")
                                : (isDark ? "border-white/15 bg-white/5" : "border-stone-300 bg-stone-200")
                            }`}
                          >
                            <span
                              className={`inline-block h-5 w-5 rounded-full transition ${
                                link.isPrimary
                                  ? "translate-x-6 bg-white"
                                  : (isDark ? "translate-x-1 bg-zinc-300" : "translate-x-1 bg-white")
                              }`}
                            />
                          </button>
                          <span className="text-sm font-semibold">{copy.primaryLabel}</span>
                        </span>
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <aside className="space-y-6">
            <div className={card}>
              <p className={subLabel}>{copy.preview}</p>
              <div className="mt-4 space-y-3">
                <div className={innerCard}>
                  <p className="text-sm font-semibold">{copy.previewUrlTitle}</p>
                  <p className="mt-2 text-sm font-medium">{publicUrl}</p>
                  <p className={`mt-2 text-sm leading-6 ${muted}`}>{copy.previewUrlBody}</p>
                </div>
                <div className={innerCard}>
                  {coverDataUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={coverDataUrl} alt="Preview cover" className="mb-4 h-40 w-full rounded-xl object-cover" />
                  ) : null}
                  <p className="text-lg font-black tracking-tight">{title || "Untitled project"}</p>
                  <p className={`mt-2 text-sm leading-6 ${muted}`}>{description || copy.previewEmpty}</p>
                  <div className="mt-4 space-y-2">
                    {links.filter((item) => item.platform || item.customPlatformName || item.url).map((item) => (
                      <div key={item.id} className={isDark ? "rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm" : "rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm"}>
                        <span className="font-semibold">{item.platformMode === "other" ? item.customPlatformName || copy.otherPlatform : item.platform || "Platform"}</span>
                        <span className={`ml-2 ${muted}`}>{item.url || "Link"}</span>
                        {item.isPrimary ? <span className="ml-2 text-xs font-semibold">• Primary</span> : null}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className={card}>
              <div className="flex flex-col gap-3">
                <button type="button" disabled={isSubmitting || isLoadingTemplate || !title.trim()} onClick={() => void submitProject("draft")} className={isDark ? "rounded-xl bg-white px-5 py-3 text-sm font-semibold text-black hover:bg-zinc-200 disabled:opacity-60" : "rounded-xl bg-stone-950 px-5 py-3 text-sm font-semibold text-white hover:bg-stone-800 disabled:opacity-60"}>
                  {copy.save}
                </button>
                <button type="button" disabled={isSubmitting || isLoadingTemplate || !title.trim()} onClick={() => void submitProject("scheduled")} className={isDark ? "rounded-xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10 disabled:opacity-60" : "rounded-xl border border-stone-300 bg-white px-5 py-3 text-sm font-semibold text-stone-900 hover:bg-stone-100 disabled:opacity-60"}>
                  {copy.publish}
                </button>
                {submitError ? <p className="text-sm text-rose-500">{submitError}</p> : null}
                {statusMessage ? <p className={`text-sm ${muted}`}>{statusMessage}</p> : null}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </DashboardShell>
  );
}
