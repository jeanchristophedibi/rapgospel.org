"use client";

import Link from "next/link";
import { NavbarSection } from "@/components/sections/navbar-section";
import { usePreferences } from "@/components/ui/preferences-provider";

type Props = {
  requiredRoles: string[];
};

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-10 w-10">
      <rect x="3" y="11" width="18" height="11" rx="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}

export function UnauthorizedPage({ requiredRoles }: Props) {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";

  const muted = isDark ? "text-zinc-400" : "text-stone-500";

  const copy = locale === "fr"
    ? {
        title: "Accès restreint",
        sub: "Votre compte ne dispose pas des permissions nécessaires pour accéder à cette page.",
        roles: "Rôles requis",
        dashboard: "Mon tableau de bord",
        home: "Accueil",
      }
    : {
        title: "Access restricted",
        sub: "Your account does not have the required permissions to access this page.",
        roles: "Required roles",
        dashboard: "My dashboard",
        home: "Home",
      };

  return (
    <main className={isDark ? "min-h-screen bg-black text-white" : "min-h-screen bg-stone-100 text-stone-950"}>
      <NavbarSection />

      <section className="flex min-h-[70vh] items-center justify-center px-4 py-12">
        <div className={`w-full max-w-md rounded-3xl border p-10 text-center ${isDark ? "border-white/10 bg-zinc-950/85" : "border-stone-200 bg-white"}`}>
          <div className={`mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full border ${isDark ? "border-white/10 bg-white/5 text-zinc-500" : "border-stone-200 bg-stone-100 text-stone-400"}`}>
            <LockIcon />
          </div>

          <h1 className="text-2xl font-black tracking-tight">{copy.title}</h1>
          <p className={`mt-3 text-sm leading-7 ${muted}`}>{copy.sub}</p>

          <div className={`mt-6 rounded-2xl border p-4 ${isDark ? "border-white/10 bg-black/35" : "border-stone-200 bg-stone-50"}`}>
            <p className={`text-xs uppercase tracking-[0.15em] ${isDark ? "text-zinc-500" : "text-stone-400"}`}>{copy.roles}</p>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              {requiredRoles.map((role) => (
                <span
                  key={role}
                  className={`rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.15em] ${isDark ? "border-white/15 text-zinc-300" : "border-stone-300 text-stone-600"}`}
                >
                  {role.replace("_", " ")}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-3">
            <Link
              href="/dashboard"
              className={isDark
                ? "rounded-xl bg-white py-3 text-sm font-semibold text-black transition hover:bg-zinc-200 active:scale-95"
                : "rounded-xl bg-stone-950 py-3 text-sm font-semibold text-white transition hover:bg-stone-800 active:scale-95"}
            >
              {copy.dashboard}
            </Link>
            <Link
              href="/"
              className={`rounded-xl border py-3 text-sm font-semibold transition active:scale-95 ${isDark ? "border-white/15 text-zinc-300 hover:border-white/30" : "border-stone-300 text-stone-600 hover:border-stone-500"}`}
            >
              {copy.home}
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
