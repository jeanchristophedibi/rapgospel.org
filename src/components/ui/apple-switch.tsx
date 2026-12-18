"use client";

import { useEffect, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type SwitchOption<T extends string> = {
  value: T;
  label: string;
  icon?: ReactNode;
};

type SidebarNavItem = {
  href: string;
  label: string;
  icon: ReactNode;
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

export function AppleToggleSwitch({
  checked,
  onChange,
  isDark,
  ariaLabel,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  isDark: boolean;
  ariaLabel: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-label={ariaLabel}
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-7 w-12 items-center rounded-full border transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        checked
          ? isDark
            ? "border-white/35 bg-white/25 shadow-[0_8px_20px_rgba(255,255,255,0.08)]"
            : "border-stone-400 bg-stone-300 shadow-[0_8px_20px_rgba(24,24,27,0.08)]"
          : isDark
            ? "border-white/10 bg-white/5"
            : "border-stone-200 bg-stone-100"
      }`}
    >
      <span
        className={`absolute h-5.5 w-5.5 rounded-full transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          checked
            ? isDark
              ? "left-[23px] bg-white shadow-[0_8px_16px_rgba(255,255,255,0.16)]"
              : "left-[23px] bg-stone-950 shadow-[0_8px_16px_rgba(24,24,27,0.18)]"
            : isDark
              ? "left-0.5 bg-zinc-500"
              : "left-0.5 bg-stone-400"
        }`}
      />
    </button>
  );
}

export function AppleSidebarNav({
  items,
  pathname,
  isDark,
  className = "",
}: {
  items: SidebarNavItem[];
  pathname: string;
  isDark: boolean;
  className?: string;
}) {
  const router = useRouter();

  useEffect(() => {
    items.forEach((item) => {
      router.prefetch(item.href);
    });
  }, [items, router]);

  const activeIndex = Math.max(
    0,
    items.reduce((bestIndex, item, index) => {
      const matches = pathname === item.href || pathname.startsWith(`${item.href}/`);

      if (!matches) {
        return bestIndex;
      }

      if (bestIndex === -1) {
        return index;
      }

      return item.href.length > items[bestIndex].href.length ? index : bestIndex;
    }, -1),
  );

  return (
    <nav className={`relative mt-8 flex flex-col gap-1.5 p-1 ${className}`}>
      {items.map((item, index) => {
        const active = index === activeIndex;

        return (
          <Link
            key={item.href}
            href={item.href}
            prefetch
            onMouseEnter={() => router.prefetch(item.href)}
            className={`group relative z-10 flex min-h-[46px] items-center gap-3 rounded-full px-4 py-3 text-sm transition-all duration-300 ease-[cubic-bezier(0.19,1,0.22,1)] ${
              active
                ? isDark
                  ? "bg-white font-semibold text-black shadow-[0_10px_22px_rgba(255,255,255,0.12),inset_0_1px_0_rgba(255,255,255,0.8)]"
                  : "bg-stone-950 font-semibold text-white shadow-[0_10px_24px_rgba(24,24,27,0.16),inset_0_1px_0_rgba(255,255,255,0.12)]"
                : isDark
                  ? "text-zinc-300 hover:translate-x-0.5 hover:text-white"
                  : "text-stone-600 hover:translate-x-0.5 hover:text-stone-950"
            }`}
          >
            <span
              className={`transition-all duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] ${
                active
                  ? "scale-100 opacity-100"
                  : "scale-95 opacity-75 group-hover:scale-100 group-hover:opacity-100 group-hover:rotate-[-4deg]"
              }`}
            >
              {item.icon}
            </span>
            <span className={`tracking-[0.01em] transition-transform duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] ${active ? "translate-x-0.5" : ""}`}>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
