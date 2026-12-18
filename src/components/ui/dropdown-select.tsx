"use client";

import type { ReactNode } from "react";

function ChevronDownIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
    </svg>
  );
}

type DropdownOption<T extends string> = {
  value: T;
  label: string;
};

export function DropdownSelect<T extends string>({
  label,
  valueLabel,
  isDark,
  isOpen,
  onToggle,
  ariaLabel,
  leadingIcon,
  options,
  selectedValue,
  onSelect,
}: {
  label: string;
  valueLabel: string;
  isDark: boolean;
  isOpen: boolean;
  onToggle: () => void;
  ariaLabel: string;
  leadingIcon?: ReactNode;
  options: DropdownOption<T>[];
  selectedValue: T;
  onSelect: (value: T) => void;
}) {
  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={onToggle}
        className={isDark ? "flex w-full items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white hover:bg-white/10" : "flex w-full items-center justify-between rounded-2xl border border-stone-300 bg-white px-4 py-3 text-sm text-stone-900 hover:bg-stone-50"}
        aria-expanded={isOpen}
        aria-label={ariaLabel}
      >
        <span className="flex items-center gap-2">
          {leadingIcon}
          {label}
        </span>
        <span className="flex items-center gap-2 font-semibold">
          {valueLabel}
          <ChevronDownIcon />
        </span>
      </button>

      {isOpen ? (
        <div className="grid grid-cols-3 gap-2">
          {options.map((option) => {
            const active = option.value === selectedValue;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => onSelect(option.value)}
                className={active
                  ? (isDark
                    ? "rounded-xl bg-white px-3 py-2 text-xs font-semibold text-black"
                    : "rounded-xl bg-stone-950 px-3 py-2 text-xs font-semibold text-white")
                  : (isDark
                    ? "rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-zinc-200 hover:bg-white/10"
                    : "rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-100")}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
