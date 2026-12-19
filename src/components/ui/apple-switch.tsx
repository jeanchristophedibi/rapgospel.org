"use client";

import { type ReactNode } from "react";

type SwitchOption<T extends string> = {
  value: T;
  label: string;
  icon?: ReactNode;
};

export function ApplePillSwitch<T extends string>({
  value,
  onChange,
  options,
  isDark,
  ariaLabel,
  className = "",
  hideLabels = false,
}: {
  value: T;
  onChange: (value: T) => void;
  options: SwitchOption<T>[];
  isDark: boolean;
  ariaLabel: string;
  className?: string;
  hideLabels?: boolean;
}) {
  const activeIndex = Math.max(0, options.findIndex((option) => option.value === value));
  const width = 100 / options.length;

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`relative isolate inline-grid overflow-hidden rounded-full border p-1 ${
        isDark
          ? "border-white/12 bg-white/[0.06] shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_12px_30px_rgba(0,0,0,0.24)]"
          : "border-stone-300 bg-white/95 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_10px_24px_rgba(120,113,108,0.14)]"
      } ${className}`}
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-1 top-1 rounded-full transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isDark
            ? "bg-white text-black shadow-[0_10px_24px_rgba(255,255,255,0.12),inset_0_1px_0_rgba(255,255,255,0.85)]"
            : "bg-stone-950 shadow-[0_10px_24px_rgba(24,24,27,0.18),inset_0_1px_0_rgba(255,255,255,0.12)]"
        }`}
        style={{
          left: `calc(${activeIndex * width}% + 4px)`,
          width: `calc(${width}% - 8px)`,
        }}
      />

      {options.map((option) => {
        const active = option.value === value;

        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(option.value)}
            className={`relative z-10 inline-flex min-h-10 min-w-[44px] items-center justify-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              active
                ? isDark
                  ? "text-black"
                  : "text-white"
                : isDark
                  ? "text-zinc-300 hover:text-white"
                  : "text-stone-600 hover:text-stone-950"
            }`}
          >
            {option.icon ? <span className={`transition-transform duration-500 ${active ? "scale-100 rotate-0" : "scale-95"}`}>{option.icon}</span> : null}
            {hideLabels ? <span className="sr-only">{option.label}</span> : <span>{option.label}</span>}
          </button>
        );
      })}
    </div>
  );
}

