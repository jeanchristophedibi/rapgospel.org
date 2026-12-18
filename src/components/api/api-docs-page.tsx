"use client";

import Link from "next/link";
import { NavbarSection } from "@/components/sections/navbar-section";
import { FooterSection } from "@/components/sections/footer-section";
import { usePreferences } from "@/components/ui/preferences-provider";

const endpoints = [
  { method: "GET", path: "/api/v1/tracks", description: "List published tracks with pagination and tag filters." },
  { method: "GET", path: "/api/v1/tracks/:id", description: "Retrieve a single track by ID or slug." },
  { method: "POST", path: "/api/v1/tracks", description: "Upload a new track (authenticated, multipart)." },
  { method: "GET", path: "/api/v1/playlists", description: "List public playlists." },
  { method: "GET", path: "/api/v1/events", description: "List upcoming and past events." },
  { method: "GET", path: "/api/v1/events/:id", description: "Retrieve event details." },
  { method: "GET", path: "/api/v1/users/:username", description: "Public profile data for a given username." },
  { method: "POST", path: "/api/v1/purchases", description: "Create a purchase (authenticated)." },
  { method: "GET", path: "/api/v1/purchases/:id", description: "Retrieve purchase confirmation." },
];

const methodColor: Record<string, string> = {
  GET: "text-zinc-300 border-white/15 bg-white/8",
  POST: "text-white border-white/20 bg-white/12",
  PUT: "text-zinc-300 border-white/15 bg-white/8",
  DELETE: "text-zinc-400 border-white/10 bg-white/5",
};

const methodColorLight: Record<string, string> = {
  GET: "text-stone-700 border-stone-300 bg-stone-100",
  POST: "text-stone-950 border-stone-400 bg-stone-200",
  PUT: "text-stone-700 border-stone-300 bg-stone-100",
  DELETE: "text-stone-500 border-stone-200 bg-stone-50",
};

const features = [
  { title: "REST API", body: "Standard JSON REST endpoints with predictable resource paths and HTTP status codes." },
  { title: "Authentication", body: "Bearer token authentication via OAuth2. Generate tokens from your account settings." },
  { title: "Rate limiting", body: "1,000 requests per hour for authenticated users. 60 requests per hour for public endpoints." },
  { title: "Versioning", body: "API versioned under /api/v1/. Breaking changes will be announced with a minimum 90-day deprecation window." },
];

export function ApiDocsPage() {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";

  const card = isDark
    ? "rounded-[1.75rem] border border-white/10 bg-zinc-950/85 p-6 md:p-8"
    : "rounded-[1.75rem] border border-stone-200 bg-white p-6 md:p-8";

  const muted = isDark ? "text-zinc-400" : "text-stone-500";
  const mutedSm = isDark ? "text-zinc-500" : "text-stone-400";
  const codeBg = isDark ? "rounded-lg border border-white/10 bg-black/50 px-3 py-1 font-mono text-xs text-zinc-300" : "rounded-lg border border-stone-200 bg-stone-100 px-3 py-1 font-mono text-xs text-stone-700";

  return (
    <main className={isDark ? "min-h-screen bg-black text-white" : "min-h-screen bg-stone-100 text-stone-950"}>
      <NavbarSection />

      <section className="px-4 py-10 sm:px-8">
        <div className="mx-auto max-w-5xl space-y-6">

          {/* Header */}
          <div className={card}>
            <p className={`text-xs uppercase tracking-[0.2em] ${mutedSm}`}>Developers</p>
            <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl md:text-6xl">API</h1>
            <p className={`mt-4 max-w-2xl text-sm leading-7 ${muted}`}>
              {locale === "fr"
                ? "Accédez aux données de la plateforme rapgospel.org via notre API REST. Intégrez des morceaux, des événements et des profils dans vos propres applications."
                : "Access rapgospel.org platform data via our REST API. Integrate tracks, events, and profiles into your own applications."}
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link
                href="/users/sign_in"
                className={isDark
                  ? "w-full rounded-xl bg-white px-5 py-3 text-center text-sm font-semibold text-black transition hover:bg-zinc-200 active:scale-95 sm:w-auto"
                  : "w-full rounded-xl bg-stone-950 px-5 py-3 text-center text-sm font-semibold text-white transition hover:bg-stone-800 active:scale-95 sm:w-auto"}
              >
                {locale === "fr" ? "Obtenir un token" : "Get API token"}
              </Link>
              <Link
                href="/contact"
                className={isDark
                  ? "w-full rounded-xl border border-white/15 px-5 py-3 text-center text-sm font-semibold text-zinc-200 transition hover:border-white/30 active:scale-95 sm:w-auto"
                  : "w-full rounded-xl border border-stone-300 px-5 py-3 text-center text-sm font-semibold text-stone-700 transition hover:border-stone-500 active:scale-95 sm:w-auto"}
              >
                {locale === "fr" ? "Contacter l'équipe" : "Contact us"}
              </Link>
            </div>
          </div>

          {/* Base URL */}
          <div className={card}>
            <p className={`text-xs uppercase tracking-[0.2em] ${mutedSm}`}>Base URL</p>
            <code className={`mt-4 block ${codeBg} py-3`}>https://rapgospel.org/api/v1</code>
            <p className={`mt-3 text-sm ${muted}`}>
              {locale === "fr"
                ? "Toutes les requêtes doivent inclure l'en-tête Accept: application/json. Les requêtes authentifiées nécessitent Authorization: Bearer {token}."
                : "All requests should include the Accept: application/json header. Authenticated requests require Authorization: Bearer {token}."}
            </p>
          </div>

          {/* Features */}
          <div className="grid gap-4 sm:grid-cols-2">
            {features.map((f) => (
              <div key={f.title} className={isDark
                ? "rounded-[1.5rem] border border-white/10 bg-zinc-950/85 p-6"
                : "rounded-[1.5rem] border border-stone-200 bg-white p-6"}
              >
                <h3 className="text-sm font-bold">{f.title}</h3>
                <p className={`mt-2 text-xs leading-6 ${muted}`}>{f.body}</p>
              </div>
            ))}
          </div>

          {/* Endpoints */}
          <div className={card}>
            <p className={`text-xs uppercase tracking-[0.2em] ${mutedSm}`}>{locale === "fr" ? "Points de terminaison" : "Endpoints"}</p>
            <h2 className="mt-3 text-2xl font-black tracking-tight">{locale === "fr" ? "Référence rapide" : "Quick reference"}</h2>
            <div className="mt-6 space-y-2">
              {endpoints.map((ep) => (
                <div key={`${ep.method}-${ep.path}`} className={`flex flex-col gap-2 rounded-2xl border p-4 sm:flex-row sm:items-center sm:gap-4 ${isDark ? "border-white/10 bg-black/35" : "border-stone-200 bg-stone-50"}`}>
                  <span className={`shrink-0 rounded-lg border px-2.5 py-1 text-[10px] font-black uppercase tracking-wider ${isDark ? methodColor[ep.method] : methodColorLight[ep.method]}`}>
                    {ep.method}
                  </span>
                  <code className={`shrink-0 font-mono text-xs ${isDark ? "text-zinc-300" : "text-stone-700"}`}>{ep.path}</code>
                  <p className={`text-xs ${muted}`}>{ep.description}</p>
                </div>
              ))}
            </div>
            <p className={`mt-6 text-xs ${mutedSm}`}>
              {locale === "fr"
                ? "La documentation complète avec exemples de requêtes et réponses sera disponible prochainement."
                : "Full documentation with request/response examples coming soon."}
            </p>
          </div>
        </div>
      </section>

      <FooterSection />
    </main>
  );
}
