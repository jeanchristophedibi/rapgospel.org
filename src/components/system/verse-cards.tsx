"use client";

import { useEffect, useMemo, useState } from "react";
import { usePreferences } from "@/components/ui/preferences-provider";
import { fetchPublicVerses, type VerseItem } from "@/lib/api/verses";

type VerseCardsProps = {
  fallbackVerse?: string;
};

function normalizeFallbackVerse(value: string): VerseItem | null {
  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }

  const match = trimmed.match(/^(.*?)\s*<<(.+?)>>$/);
  if (!match) {
    return {
      reference: "RapGospel",
      text: trimmed,
    };
  }

  return {
    reference: match[1]?.trim() || "RapGospel",
    text: match[2]?.trim() || trimmed,
  };
}

export function VerseCards({ fallbackVerse = "" }: VerseCardsProps) {
  const { locale, theme } = usePreferences();
  const isDark = theme === "dark";
  const [verses, setVerses] = useState<VerseItem[]>([]);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const fallbackItem = normalizeFallbackVerse(fallbackVerse);

    void fetchPublicVerses()
      .then((payload) => {
        if (cancelled) {
          return;
        }

        const nextVerses = payload.groups.flatMap((group) =>
          group.verses
            .filter((verse) => typeof verse.reference === "string" && typeof verse.text === "string")
            .map((verse) => ({
              reference: verse.reference.trim(),
              text: verse.text.trim(),
            }))
            .filter((verse) => verse.reference && verse.text),
        );

        setVerses(nextVerses.length ? nextVerses : fallbackItem ? [fallbackItem] : []);
      })
      .catch(() => {
        if (cancelled) {
          return;
        }

        setVerses(fallbackItem ? [fallbackItem] : []);
      });

    return () => {
      cancelled = true;
    };
  }, [fallbackVerse]);

  const visibleVerses = useMemo(() => verses.slice(0, 2), [verses]);

  if (!visibleVerses.length || dismissed) {
    return null;
  }

  const copy = locale === "fr"
    ? {
        label: "Verset du jour",
        close: "Fermer le verset",
      }
    : {
        label: "Daily verse",
        close: "Close verse",
      };

  return (
    <div className="mb-3 flex w-[min(18rem,calc(100vw-2rem))] flex-col gap-2">
      {visibleVerses.map((verse, index) => (
        <article
          key={`${verse.reference}-${index}`}
          className={`relative rounded-[1.4rem] border px-4 py-3 backdrop-blur-xl transition duration-300 ${
            isDark
              ? "border-white/10 bg-zinc-950/88 text-white shadow-lg shadow-black/25"
              : "border-stone-200 bg-white/95 text-stone-950 shadow-lg shadow-stone-300/20"
          } ${index === 1 ? "translate-x-3 opacity-90" : ""}`}
        >
          {index === 0 ? (
            <button
              type="button"
              aria-label={copy.close}
              onClick={() => setDismissed(true)}
              className={`absolute right-2 top-2 inline-flex h-7 w-7 items-center justify-center rounded-full sm:hidden ${
                isDark
                  ? "bg-white/8 text-zinc-300 hover:bg-white/12 hover:text-white"
                  : "bg-stone-100 text-stone-500 hover:bg-stone-200 hover:text-stone-950"
              }`}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </button>
          ) : null}
          <p className={`text-[10px] font-black uppercase tracking-[0.22em] ${isDark ? "text-brand-200" : "text-brand-700"}`}>
            {index === 0 ? copy.label : verse.reference}
          </p>
          <p className={`mt-2 line-clamp-3 text-sm leading-6 ${isDark ? "text-zinc-100" : "text-stone-700"}`}>
            {verse.text}
          </p>
          {index === 0 ? (
            <p className={`mt-2 text-[11px] font-semibold ${isDark ? "text-zinc-400" : "text-stone-500"}`}>
              {verse.reference}
            </p>
          ) : null}
        </article>
      ))}
    </div>
  );
}
