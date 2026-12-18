"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { BackLink } from "@/components/ui/back-link";
import { usePreferences } from "@/components/ui/preferences-provider";
import { fetchManagedProjects, publishManagedProject, type CreatorProject } from "@/lib/api/dashboard-pages";
import { type SessionUser } from "@/lib/auth-constants";

const statusMap = {
  published: {
    dark: "border-emerald-400/20 bg-emerald-400/10 text-emerald-300",
    light: "border-emerald-300 bg-emerald-50 text-emerald-700",
  },
  draft: {
    dark: "border-amber-400/20 bg-amber-400/10 text-amber-200",
    light: "border-amber-300 bg-amber-50 text-amber-700",
  },
} as const;

export function DashboardProjectLinksPage({ user }: { user: SessionUser }) {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";
  const [projects, setProjects] = useState<CreatorProject[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [publishingProjectId, setPublishingProjectId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    setIsLoading(true);
    setErrorMessage(null);

    fetchManagedProjects()
      .then((items) => {
        if (!cancelled) {
          setProjects(items);
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setProjects([]);
          setErrorMessage(error instanceof Error ? error.message : "Unable to load smart links.");
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const totals = useMemo(() => ({
    destinations: projects.reduce((sum, project) => sum + project.destinationCount, 0),
    clicks: projects.reduce((sum, project) => sum + project.totalClicks, 0),
    published: projects.filter((project) => project.status === "published").length,
    draft: projects.filter((project) => project.status === "draft").length,
  }), [projects]);

  const copy = locale === "fr"
    ? {
        back: "Tableau de bord",
        label: "Smart links",
        title: "Mes pages de liens",
        sub: "Les smart links sont maintenant charges depuis les endpoints createur du backend.",
        create: "Nouveau smart link",
        publicUrl: "URL publique",
        destinations: "Destinations",
        clicks: "Clics",
        published: "Publies",
        draft: "Brouillons",
        topPlatform: "Top plateforme",
        updatedAt: "Mis a jour",
        empty: "Aucun smart link ne remonte depuis l'API.",
        loading: "Chargement des smart links...",
        copyLink: "Copier le lien",
        publish: "Publier",
        publishing: "Publication...",
        edit: "Modifier",
      }
    : {
        back: "Dashboard",
        label: "Smart links",
        title: "My smart link pages",
        sub: "Smart links are now loaded from the creator backend endpoints.",
        create: "New smart link",
        publicUrl: "Public URL",
        destinations: "Destinations",
        clicks: "Clicks",
        published: "Published",
        draft: "Drafts",
        topPlatform: "Top platform",
        updatedAt: "Updated",
        empty: "No smart link is currently returned by the API.",
        loading: "Loading smart links...",
        copyLink: "Copy link",
        publish: "Publish",
        publishing: "Publishing...",
        edit: "Edit",
      };

  const card = isDark
    ? "rounded-[1.75rem] border border-white/10 bg-zinc-950/85 p-5 sm:p-6 md:p-8"
    : "rounded-[1.75rem] border border-stone-200 bg-white p-5 sm:p-6 md:p-8";
  const innerCard = isDark
    ? "rounded-[1.25rem] border border-white/10 bg-black/35 p-4"
    : "rounded-[1.25rem] border border-stone-200 bg-stone-50 p-4";
  const subLabel = isDark ? "text-xs uppercase tracking-[0.18em] text-zinc-500" : "text-xs uppercase tracking-[0.18em] text-stone-400";
  const muted = isDark ? "text-zinc-400" : "text-stone-500";
  const mutedSm = isDark ? "text-zinc-500" : "text-stone-400";

  async function handlePublish(projectId: string) {
    try {
      setPublishingProjectId(projectId);
      setErrorMessage(null);
      await publishManagedProject(projectId);
      setProjects((current) => current.map((project) => (
        project.id === projectId ? { ...project, status: "published" } : project
      )));
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to publish smart link.");
    } finally {
      setPublishingProjectId(null);
    }
  }

  return (
    <DashboardShell user={user}>
      <div className="space-y-6">
        <BackLink href="/dashboard" label={copy.back} isDark={isDark} />

        <div className={card}>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="max-w-3xl">
              <p className={`text-xs uppercase tracking-[0.2em] ${mutedSm}`}>{copy.label}</p>
              <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">{copy.title}</h1>
              <p className={`mt-3 text-sm leading-7 ${muted}`}>{copy.sub}</p>
            </div>
            <Link
              href="/dashboard/projects/new"
              className={isDark
                ? "inline-flex justify-center rounded-xl bg-white px-5 py-3 text-sm font-semibold text-black transition hover:bg-zinc-200"
                : "inline-flex justify-center rounded-xl bg-stone-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-stone-800"}
            >
              {copy.create}
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className={innerCard}>
            <p className={subLabel}>{copy.destinations}</p>
            <p className="mt-3 text-3xl font-black tracking-tight">{totals.destinations}</p>
          </div>
          <div className={innerCard}>
            <p className={subLabel}>{copy.clicks}</p>
            <p className="mt-3 text-3xl font-black tracking-tight">{totals.clicks.toLocaleString("en-US")}</p>
          </div>
          <div className={innerCard}>
            <p className={subLabel}>{copy.published}</p>
            <p className="mt-3 text-3xl font-black tracking-tight">{totals.published}</p>
          </div>
          <div className={innerCard}>
            <p className={subLabel}>{copy.draft}</p>
            <p className="mt-3 text-3xl font-black tracking-tight">{totals.draft}</p>
          </div>
        </div>

        <div className={card}>
          <p className={subLabel}>{copy.title}</p>
          <div className="mt-5 space-y-3">
            {errorMessage ? (
              <p className="text-sm text-rose-500">{errorMessage}</p>
            ) : isLoading ? (
              <p className={`text-sm ${muted}`}>{copy.loading}</p>
            ) : projects.length === 0 ? (
              <p className={`py-8 text-center text-sm ${muted}`}>{copy.empty}</p>
            ) : (
              projects.map((project) => (
                <article
                  key={project.id}
                  className={isDark ? "rounded-[1.5rem] border border-white/10 bg-black/35 p-4 sm:p-5" : "rounded-[1.5rem] border border-stone-200 bg-stone-50 p-4 sm:p-5"}
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-lg font-bold">{project.title}</h2>
                        <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.18em] ${
                          isDark ? statusMap[project.status].dark : statusMap[project.status].light
                        }`}>
                          {project.status}
                        </span>
                        <span className={isDark ? "rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[10px] uppercase tracking-[0.18em] text-zinc-400" : "rounded-full border border-stone-300 bg-white px-2.5 py-0.5 text-[10px] uppercase tracking-[0.18em] text-stone-500"}>
                          {project.type}
                        </span>
                      </div>
                      <p className={`mt-2 text-sm ${muted}`}>{copy.publicUrl}: <span className="font-medium text-brand-600">{project.publicUrl}</span></p>
                    </div>

                    <div className="flex gap-2">
                      {project.status === "draft" ? (
                        <button
                          type="button"
                          onClick={() => {
                            void handlePublish(project.id);
                          }}
                          disabled={publishingProjectId === project.id}
                          className={isDark
                            ? "rounded-full bg-white px-4 py-2 text-xs font-semibold text-black transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:bg-zinc-700 disabled:text-zinc-300"
                            : "rounded-full bg-stone-950 px-4 py-2 text-xs font-semibold text-white transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-stone-600"}
                        >
                          {publishingProjectId === project.id ? copy.publishing : copy.publish}
                        </button>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => {
                          void navigator.clipboard.writeText(project.publicUrl);
                        }}
                        className={isDark ? "rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10" : "rounded-full border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-900 hover:bg-stone-100"}
                      >
                        {copy.copyLink}
                      </button>
                      <Link href={`/dashboard/projects/new?template=${project.slug}`} className={isDark ? "rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10" : "rounded-full border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-900 hover:bg-stone-100"}>
                        {copy.edit}
                      </Link>
                    </div>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <div>
                      <p className={subLabel}>{copy.destinations}</p>
                      <p className="mt-1 text-sm font-semibold">{project.destinationCount}</p>
                    </div>
                    <div>
                      <p className={subLabel}>{copy.clicks}</p>
                      <p className="mt-1 text-sm font-semibold">{project.totalClicks.toLocaleString("en-US")}</p>
                    </div>
                    <div>
                      <p className={subLabel}>{copy.topPlatform}</p>
                      <p className="mt-1 text-sm font-semibold">{project.topPlatform}</p>
                    </div>
                    <div>
                      <p className={subLabel}>{copy.updatedAt}</p>
                      <p className="mt-1 text-sm font-semibold">{project.updatedAt ? new Date(project.updatedAt).toLocaleDateString(locale === "fr" ? "fr-FR" : "en-US") : "-"}</p>
                    </div>
                  </div>
                </article>
              ))
            )}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
