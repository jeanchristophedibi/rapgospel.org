"use client";

import Link from "next/link";

type StatItem = { label: string; value: string; sub: string };
type ActionItem = { href: string; label: string; sub: string; Icon: () => React.ReactElement };

type Props = {
  isDark: boolean;
  locale: string;
  overviewLabel: string;
  overviewTitle: string;
  overviewSub: string;
  stats: StatItem[];
  actions: ActionItem[];
};

export function DashboardOverview({ isDark, locale, overviewLabel, overviewTitle, overviewSub, stats, actions }: Props) {
  const card = isDark
    ? "rounded-[1.75rem] border border-white/10 bg-zinc-950/85 p-6"
    : "rounded-[1.75rem] border border-stone-200 bg-white p-6";
  const innerCard = isDark
    ? "rounded-[1.25rem] border border-white/10 bg-black/35 p-4"
    : "rounded-[1.25rem] border border-stone-200 bg-stone-50 p-4";
  const subLabel = isDark
    ? "text-xs uppercase tracking-[0.18em] text-zinc-500"
    : "text-xs uppercase tracking-[0.18em] text-stone-400";
  const muted = isDark ? "text-zinc-400" : "text-stone-500";
  const mutedSm = isDark ? "text-zinc-500" : "text-stone-400";

  return (
    <>
      {/* Stats */}
      <section className={`${card} md:p-8`}>
        <p className={subLabel}>{overviewLabel}</p>
        <h2 className="mt-2 text-3xl font-black tracking-tight md:text-4xl">{overviewTitle}</h2>
        <p className={`mt-3 max-w-2xl text-sm leading-7 ${muted}`}>{overviewSub}</p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className={innerCard}>
              <p className={subLabel}>{stat.label}</p>
              <p className="mt-3 text-3xl font-black tracking-tight">{stat.value}</p>
              <p className={`mt-1 text-xs ${mutedSm}`}>{stat.sub}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Quick publish */}
      {actions.length > 0 && (
        <section className={`${card} md:p-8`}>
          <p className={subLabel}>{locale === "fr" ? "Publication rapide" : "Quick publish"}</p>
          <h2 className="mt-2 text-xl font-black tracking-tight">
            {locale === "fr" ? "Que souhaitez-vous publier ?" : "What do you want to publish?"}
          </h2>
          <div className={`mt-6 grid gap-3 ${actions.length === 1 ? "" : actions.length === 2 ? "sm:grid-cols-2" : "sm:grid-cols-3"}`}>
            {actions.map(({ href, label, sub, Icon }) => (
              <Link
                key={href}
                href={href}
                className={isDark
                  ? "group flex flex-col gap-3 rounded-2xl border border-white/10 bg-black/35 p-5 transition hover:border-white/25 hover:bg-white/5"
                  : "group flex flex-col gap-3 rounded-2xl border border-stone-200 bg-stone-50 p-5 transition hover:border-stone-400 hover:bg-white"}
              >
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl border transition ${
                  isDark
                    ? "border-white/15 bg-white/8 text-zinc-300 group-hover:border-white/30 group-hover:text-white"
                    : "border-stone-300 bg-white text-stone-600 group-hover:border-stone-500 group-hover:text-stone-950"
                }`}>
                  <Icon />
                </div>
                <div>
                  <p className="text-sm font-bold leading-snug">{label}</p>
                  <p className={`mt-0.5 text-xs ${mutedSm}`}>{sub}</p>
                </div>
                <div className={`mt-auto flex items-center gap-1 text-xs font-semibold transition ${
                  isDark ? "text-zinc-500 group-hover:text-zinc-300" : "text-stone-400 group-hover:text-stone-700"
                }`}>
                  {locale === "fr" ? "Commencer" : "Start"}
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-3 w-3">
                    <path d="M5 12h14" /><path d="m12 5 7 7-7 7" />
                  </svg>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
