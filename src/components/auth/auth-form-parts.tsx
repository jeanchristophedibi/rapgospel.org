"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePreferences } from "@/components/ui/preferences-provider";

function EyeIcon({ open }: { open: boolean }) {
  return open ? (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <path d="m3 3 18 18" />
      <path d="M10.6 10.7a3 3 0 0 0 4.2 4.2" />
      <path d="M9.9 5.1A10.9 10.9 0 0 1 12 5c6.5 0 10 7 10 7a17.6 17.6 0 0 1-4 4.9" />
      <path d="M6.6 6.7C3.8 8.5 2 12 2 12s3.5 7 10 7a10.7 10.7 0 0 0 5.1-1.2" />
    </svg>
  );
}

export function AuthInput({
  type = "text",
  name,
  placeholder,
  autoComplete,
  required = false,
  value,
  onChange,
}: {
  type?: string;
  name: string;
  placeholder: string;
  autoComplete?: string;
  required?: boolean;
  value?: string;
  onChange?: (value: string) => void;
}) {
  const { theme } = usePreferences();
  const isDark = theme === "dark";
  const isPassword = type === "password";
  const [showPassword, setShowPassword] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [innerValue, setInnerValue] = useState("");
  const [revealedValue, setRevealedValue] = useState("");
  const revealTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const currentValue = value ?? innerValue;
  const inputType = isPassword && (showPassword || isAnimating) ? "text" : type;

  useEffect(() => {
    return () => {
      if (revealTimerRef.current) {
        clearInterval(revealTimerRef.current);
        revealTimerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!isAnimating) {
      setRevealedValue(currentValue);
    }
  }, [currentValue, isAnimating]);

  function togglePasswordVisibility() {
    if (!isPassword) {
      return;
    }

    if (revealTimerRef.current) {
      clearInterval(revealTimerRef.current);
      revealTimerRef.current = null;
    }

    setIsAnimating(true);

    if (showPassword) {
      let index = currentValue.length;
      setRevealedValue(currentValue);

      revealTimerRef.current = setInterval(() => {
        index -= 1;
        setRevealedValue(currentValue.slice(0, Math.max(index, 0)));

        if (index <= 0 && revealTimerRef.current) {
          clearInterval(revealTimerRef.current);
          revealTimerRef.current = null;
          setShowPassword(false);
          setIsAnimating(false);
          setRevealedValue(currentValue);
        }
      }, 20);

      return;
    }

    setShowPassword(true);
    setRevealedValue("");
    let index = 0;

    revealTimerRef.current = setInterval(() => {
      index += 1;
      setRevealedValue(currentValue.slice(0, index));

      if (index >= currentValue.length && revealTimerRef.current) {
        clearInterval(revealTimerRef.current);
        revealTimerRef.current = null;
        setIsAnimating(false);
      }
    }, 28);
  }

  return (
    <div className="relative">
      <input
        type={inputType}
        name={name}
        autoComplete={autoComplete}
        placeholder={placeholder}
        required={required}
        value={isPassword ? (showPassword || isAnimating ? revealedValue : currentValue) : currentValue}
        onChange={(event) => {
          const nextValue = event.target.value;
          if (value === undefined) {
            setInnerValue(nextValue);
          }
          setRevealedValue(nextValue);
          onChange?.(nextValue);
        }}
        className={isDark
          ? `block w-full rounded-xl border border-white/12 bg-black px-4 py-3 text-sm text-white outline-none transition placeholder:text-zinc-500 focus:border-brand-600 focus:ring-2 focus:ring-brand-600/30 ${isPassword ? "pr-11" : ""}`
          : `block w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-sm text-stone-950 outline-none transition placeholder:text-stone-400 focus:border-brand-600 focus:ring-2 focus:ring-brand-600/30 ${isPassword ? "pr-11" : ""}`}
      />

      {isPassword ? (
        <button
          type="button"
          onMouseDown={(event) => event.preventDefault()}
          onClick={togglePasswordVisibility}
          aria-label={showPassword ? "Hide password" : "Show password"}
          title={showPassword ? "Hide password" : "Show password"}
          className={isDark
            ? "absolute right-2 top-1/2 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full -translate-y-1/2 text-zinc-400 transition hover:bg-white/5 hover:text-white"
            : "absolute right-2 top-1/2 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full -translate-y-1/2 text-stone-500 transition hover:bg-stone-100 hover:text-stone-950"}
        >
          <EyeIcon open={showPassword} />
        </button>
      ) : null}
    </div>
  );
}

export function SocialAuthButtons() {
  const { locale, theme } = usePreferences();
  const isDark = theme === "dark";

  return (
    <div className="space-y-3">
      <button
        type="button"
        disabled
        aria-disabled="true"
        className={isDark
          ? "inline-flex w-full cursor-not-allowed items-center justify-center rounded-xl border border-white/8 bg-zinc-950 px-4 py-3 text-sm font-medium text-zinc-500 opacity-55"
          : "inline-flex w-full cursor-not-allowed items-center justify-center rounded-xl border border-stone-300 bg-stone-100 px-4 py-3 text-sm font-medium text-stone-400 opacity-70"}
      >
        {locale === "fr" ? "Continuer avec Google" : "Continue with Google"}
      </button>
      <button
        type="button"
        disabled
        aria-disabled="true"
        className={isDark
          ? "inline-flex w-full cursor-not-allowed items-center justify-center rounded-xl border border-white/8 bg-zinc-950 px-4 py-3 text-sm font-medium text-zinc-500 opacity-55"
          : "inline-flex w-full cursor-not-allowed items-center justify-center rounded-xl border border-stone-300 bg-stone-100 px-4 py-3 text-sm font-medium text-stone-400 opacity-70"}
      >
        {locale === "fr" ? "Continuer avec Discord" : "Continue with Discord"}
      </button>
    </div>
  );
}

export function AuthDivider({ text }: { text: string }) {
  const { theme } = usePreferences();
  const isDark = theme === "dark";

  return (
    <div className="relative my-6">
      <div className="absolute inset-0 flex items-center">
        <div className={isDark ? "w-full border-t border-white/10" : "w-full border-t border-stone-300"} />
      </div>
      <div className={isDark ? "relative flex justify-center text-xs uppercase tracking-[0.22em] text-zinc-500" : "relative flex justify-center text-xs uppercase tracking-[0.22em] text-stone-500"}>
        <span className={isDark ? "bg-zinc-950 px-3" : "bg-white px-3"}>{text}</span>
      </div>
    </div>
  );
}

export function AuthFooterLink({
  question,
  href,
  label,
}: {
  question: string;
  href: string;
  label: string;
}) {
  const { theme } = usePreferences();
  const isDark = theme === "dark";

  return (
    <p className={isDark ? "text-sm text-zinc-400" : "text-sm text-stone-600"}>
      {question}{" "}
      <Link href={href} className="font-medium text-brand-200 transition hover:text-white">
        {label}
      </Link>
    </p>
  );
}
