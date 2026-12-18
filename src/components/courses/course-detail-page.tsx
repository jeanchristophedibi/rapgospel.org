"use client";

import Image from "next/image";
import Link from "next/link";
import { NavbarSection } from "@/components/sections/navbar-section";
import { FooterSection } from "@/components/sections/footer-section";
import { usePreferences } from "@/components/ui/preferences-provider";

type CourseCover = {
  small?: string | null;
  medium?: string | null;
  large?: string | null;
};

type CourseAuthor = {
  username?: string | null;
  name?: string | null;
};

type CourseModule = {
  title: string;
  duration?: string | null;
};

export type CourseDetail = {
  slug: string;
  title: string;
  description?: string | null;
  cover?: string | null;
  cover_url?: string | CourseCover | null;
  level?: string | null;
  lessons?: number | null;
  duration?: string | null;
  free?: boolean | null;
  price?: number | null;
  instructor?: string | null;
  author?: CourseAuthor | null;
  outcomes?: string[] | null;
  modules?: CourseModule[] | null;
};

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
      <path d="M8 6.5v11l9-5.5z" />
    </svg>
  );
}

function resolveCourseCover(course: CourseDetail) {
  if (typeof course.cover === "string" && course.cover) {
    return course.cover;
  }

  if (typeof course.cover_url === "string" && course.cover_url) {
    return course.cover_url;
  }

  if (course.cover_url && typeof course.cover_url === "object") {
    return course.cover_url.large ?? course.cover_url.medium ?? course.cover_url.small ?? "/placeholder-cover.svg";
  }

  return "/placeholder-cover.svg";
}

export function CourseDetailPage({ course }: { course: CourseDetail }) {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";

  const cover = resolveCourseCover(course);
  const isFree = typeof course.free === "boolean" ? course.free : Number(course.price ?? 0) <= 0;
  const lessonsCount = typeof course.lessons === "number" ? course.lessons : Array.isArray(course.modules) ? course.modules.length : 0;
  const outcomes = Array.isArray(course.outcomes) ? course.outcomes : [];
  const modules = Array.isArray(course.modules) ? course.modules : [];
  const duration = course.duration ?? (locale === "fr" ? "À venir" : "Coming soon");
  const level = course.level ?? (locale === "fr" ? "Bientôt" : "Upcoming");
  const instructor = course.instructor ?? course.author?.username ?? course.author?.name ?? "rapgospel";

  const copy = locale === "fr"
    ? {
        free: "Gratuit",
        pro: "Pro",
        lessons: "leçons",
        outcomes: "Ce que vous allez apprendre",
        modules: "Modules",
        instructor: "Instructeur",
        start: "Commencer le cours",
        browse: "Voir tous les cours",
        emptyOutcomes: "Les objectifs seront publiés avec le programme final du cours.",
        emptyModules: "Le détail des modules sera ajouté quand le contenu de formation sera disponible.",
      }
    : {
        free: "Free",
        pro: "Pro",
        lessons: "lessons",
        outcomes: "What you will learn",
        modules: "Modules",
        instructor: "Instructor",
        start: "Start course",
        browse: "Browse all courses",
        emptyOutcomes: "Learning outcomes will be published with the final course program.",
        emptyModules: "Module details will be added when the training content is available.",
      };

  const card = isDark
    ? "rounded-[2rem] border border-white/10 bg-zinc-950/85"
    : "rounded-[2rem] border border-stone-200 bg-white";
  const muted = isDark ? "text-zinc-400" : "text-stone-600";
  const mutedSm = isDark ? "text-zinc-500" : "text-stone-400";

  return (
    <main className={isDark ? "min-h-screen bg-black text-white" : "min-h-screen bg-stone-100 text-stone-950"}>
      <NavbarSection />

      <section className="px-4 py-10 sm:px-8 md:py-16">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_24rem]">
            <div className="space-y-6">
              <section className={`${card} overflow-hidden`}>
                <div className="grid gap-0 lg:grid-cols-[1.15fr_minmax(0,1fr)]">
                  <div className="relative min-h-80">
                    <Image src={cover} alt={course.title} fill className="object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                  </div>
                  <div className="p-6 md:p-8">
                    <p className={`text-xs uppercase tracking-[0.22em] ${mutedSm}`}>rapgospel.org</p>
                    <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl md:text-5xl">{course.title}</h1>
                    <p className={`mt-4 text-sm leading-7 ${muted}`}>{course.description ?? ""}</p>

                    <div className="mt-6 flex flex-wrap gap-2">
                      <span className={isDark ? "rounded-full border border-white/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-zinc-300" : "rounded-full border border-stone-300 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-stone-700"}>{level}</span>
                      <span className={isDark ? "rounded-full border border-white/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-zinc-300" : "rounded-full border border-stone-300 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-stone-700"}>{lessonsCount} {copy.lessons}</span>
                      <span className={isDark ? "rounded-full border border-white/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-zinc-300" : "rounded-full border border-stone-300 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-stone-700"}>{duration}</span>
                      <span className={isFree
                        ? isDark ? "rounded-full border border-white/15 bg-white/8 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-white" : "rounded-full border border-stone-300 bg-stone-950 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-white"
                        : isDark ? "rounded-full border border-white/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-zinc-400" : "rounded-full border border-stone-300 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-stone-500"}>
                        {isFree ? copy.free : copy.pro}
                      </span>
                    </div>

                    <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                      <button type="button" className="w-full rounded-2xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-700 sm:w-auto">
                        {copy.start}
                      </button>
                      <Link href="/courses" className={isDark ? "w-full rounded-2xl border border-white/10 px-5 py-3 text-center text-sm font-semibold text-white transition hover:border-white/25 hover:bg-white/5 sm:w-auto" : "w-full rounded-2xl border border-stone-300 px-5 py-3 text-center text-sm font-semibold text-stone-950 transition hover:border-stone-500 hover:bg-stone-100 sm:w-auto"}>
                        {copy.browse}
                      </Link>
                    </div>
                  </div>
                </div>
              </section>

              <section className={`${card} p-6 md:p-8`}>
                <h2 className="text-2xl font-black tracking-tight">{copy.outcomes}</h2>
                {outcomes.length > 0 ? (
                  <div className="mt-6 grid gap-4 md:grid-cols-3">
                    {outcomes.map((outcome) => (
                      <div key={outcome} className={isDark ? "rounded-[1.5rem] border border-white/10 bg-black/35 p-5" : "rounded-[1.5rem] border border-stone-200 bg-stone-50 p-5"}>
                        <p className={`text-sm leading-7 ${muted}`}>{outcome}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className={`mt-6 text-sm leading-7 ${muted}`}>{copy.emptyOutcomes}</p>
                )}
              </section>

              <section className={`${card} p-6 md:p-8`}>
                <h2 className="text-2xl font-black tracking-tight">{copy.modules}</h2>
                {modules.length > 0 ? (
                  <div className="mt-6 space-y-3">
                    {modules.map((module, index) => (
                      <div key={`${module.title}-${index}`} className={isDark ? "flex items-center gap-4 rounded-[1.5rem] border border-white/10 bg-black/35 p-4" : "flex items-center gap-4 rounded-[1.5rem] border border-stone-200 bg-stone-50 p-4"}>
                        <div className={isDark ? "flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-sm font-bold text-white" : "flex h-10 w-10 items-center justify-center rounded-full border border-stone-300 bg-white text-sm font-bold text-stone-950"}>
                          {index + 1}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold">{module.title}</p>
                          <p className={`mt-1 text-xs ${mutedSm}`}>{module.duration ?? duration}</p>
                        </div>
                        <div className={isDark ? "flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white" : "flex h-9 w-9 items-center justify-center rounded-full border border-stone-300 bg-white text-stone-950"}>
                          <PlayIcon />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className={`mt-6 text-sm leading-7 ${muted}`}>{copy.emptyModules}</p>
                )}
              </section>
            </div>

            <aside className="order-first space-y-6 xl:order-none">
              <section className={`${card} p-6`}>
                <p className={`text-xs uppercase tracking-[0.22em] ${mutedSm}`}>{copy.instructor}</p>
                <p className="mt-3 text-2xl font-black tracking-tight">@{instructor}</p>
                <p className={`mt-3 text-sm leading-7 ${muted}`}>{level} course with {lessonsCount} {copy.lessons} across {duration}.</p>
              </section>
            </aside>
          </div>
        </div>
      </section>

      <FooterSection />
    </main>
  );
}
