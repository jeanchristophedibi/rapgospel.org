"use client";

import { useState, useEffect, useRef } from "react";

// ─── Brand icons ────────────────────────────────────────────────────────────

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function TikTokIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.73a4.85 4.85 0 0 1-1.01-.04z" />
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z" />
    </svg>
  );
}

function CopyIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <rect x="9" y="9" width="13" height="13" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" className="h-4 w-4">
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
  );
}

function ShareIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7" />
      <path d="M12 3v12" />
      <path d="m7 8 5-5 5 5" />
    </svg>
  );
}

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <path d="M18 6 6 18" /><path d="m6 6 12 12" />
    </svg>
  );
}

// ─── Radial items config ────────────────────────────────────────────────────

const RADIUS = 72; // px from button center
// Angles in degrees — standard math (0° = right, 90° = up-on-screen, counterclockwise)
// Fan from left to right, arcing upward
const ANGLES = [148, 114, 90, 66, 32]; // leftmost → rightmost

function angleToOffset(deg: number) {
  const rad = (deg * Math.PI) / 180;
  return {
    x: Math.cos(rad) * RADIUS,
    y: -Math.sin(rad) * RADIUS, // negate because CSS y goes down
  };
}

// ─── Types ──────────────────────────────────────────────────────────────────

type Props = {
  isDark: boolean;
  label: string;
  copiedLabel: string;
  className?: string;
  url?: string;
};

// ─── Component ──────────────────────────────────────────────────────────────

export function ShareButton({ isDark, label, copiedLabel, className, url }: Props) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const currentUrl = typeof window !== "undefined" ? window.location.href : "";
  const target = (() => {
    const raw = url ?? currentUrl;

    if (typeof window === "undefined" || !raw) {
      return raw;
    }

    try {
      return new URL(raw, window.location.origin).toString();
    } catch {
      return raw;
    }
  })();
  const encoded = encodeURIComponent(target);

  const socials = [
    {
      id: "tiktok",
      Icon: TikTokIcon,
      label: "TikTok",
      onClick: () => { navigator.clipboard.writeText(target).catch(() => {}); handleClose(); },
    },
    {
      id: "instagram",
      Icon: InstagramIcon,
      label: "Instagram",
      onClick: () => { navigator.clipboard.writeText(target).catch(() => {}); handleClose(); },
    },
    {
      id: "facebook",
      Icon: FacebookIcon,
      label: "Facebook",
      onClick: () => { window.open(`https://www.facebook.com/sharer/sharer.php?u=${encoded}`, "_blank", "noopener"); handleClose(); },
    },
    {
      id: "whatsapp",
      Icon: WhatsAppIcon,
      label: "WhatsApp",
      onClick: () => { window.open(`https://wa.me/?text=${encoded}`, "_blank", "noopener"); handleClose(); },
    },
    {
      id: "copy",
      Icon: copied ? CheckIcon : CopyIcon,
      label: copied ? copiedLabel : "Copy link",
      onClick: () => {
        navigator.clipboard.writeText(target).catch(() => {});
        setCopied(true);
        setTimeout(() => { setCopied(false); handleClose(); }, 1200);
      },
    },
  ];

  function handleClose() {
    setOpen(false);
  }

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [open]);

  const baseClass = className ?? (isDark
    ? "flex items-center gap-1.5 rounded-xl border border-white/10 px-4 py-3 text-sm text-zinc-400 transition-all duration-200 hover:border-white/30 hover:text-white active:scale-95"
    : "flex items-center gap-1.5 rounded-xl border border-stone-300 px-4 py-3 text-sm text-stone-500 transition-all duration-200 hover:border-stone-500 hover:text-stone-950 active:scale-95");

  const openClass = isDark
    ? "flex items-center gap-1.5 rounded-xl border border-white/30 bg-white/8 px-4 py-3 text-sm text-white transition-all duration-200"
    : "flex items-center gap-1.5 rounded-xl border border-stone-500 bg-stone-100 px-4 py-3 text-sm text-stone-950 transition-all duration-200";

  return (
    <div ref={ref} className="relative">
      {/* Radial items */}
      {socials.map((item, i) => {
        const { x, y } = angleToOffset(ANGLES[i]);
        const delay = open ? i * 40 : (socials.length - 1 - i) * 30;

        return (
          <div
            key={item.id}
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: open
                ? `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) scale(1)`
                : "translate(-50%, -50%) scale(0)",
              transitionProperty: "transform, opacity",
              transitionDuration: open ? "280ms" : "180ms",
              transitionTimingFunction: open ? "cubic-bezier(0.34, 1.56, 0.64, 1)" : "ease-in",
              transitionDelay: `${delay}ms`,
              opacity: open ? 1 : 0,
              zIndex: 50,
              pointerEvents: open ? "auto" : "none",
            }}
          >
            <button
              type="button"
              onClick={item.onClick}
              title={item.label}
              aria-label={item.label}
              className={
                isDark
                  ? "flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-zinc-900 text-zinc-200 shadow-lg shadow-black/40 transition-all duration-150 hover:scale-110 hover:border-white/40 hover:bg-zinc-800 hover:text-white active:scale-95"
                  : "flex h-9 w-9 items-center justify-center rounded-full border border-stone-300 bg-white text-stone-700 shadow-lg shadow-stone-200/60 transition-all duration-150 hover:scale-110 hover:border-stone-500 hover:bg-stone-100 hover:text-stone-950 active:scale-95"
              }
            >
              <item.Icon />
            </button>

            {/* Tooltip label */}
            <span
              className={
                isDark
                  ? "pointer-events-none absolute left-1/2 -translate-x-1/2 top-full mt-1.5 whitespace-nowrap rounded-md bg-zinc-900 border border-white/10 px-2 py-1 text-[10px] text-zinc-300 opacity-0 transition-opacity duration-150 group-hover:opacity-100"
                  : "pointer-events-none absolute left-1/2 -translate-x-1/2 top-full mt-1.5 whitespace-nowrap rounded-md bg-white border border-stone-300 px-2 py-1 text-[10px] text-stone-600 opacity-0 transition-opacity duration-150"
              }
              style={{ opacity: open ? undefined : 0 }}
            >
              {item.label}
            </span>
          </div>
        );
      })}

      {/* Main trigger button */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={label}
        aria-expanded={open}
        className={`${open ? openClass : baseClass} relative z-10`}
      >
        {/* Icon swap: Share ↔ X */}
        <span className="relative flex h-4 w-4 shrink-0">
          <span
            className={`absolute inset-0 transition-all duration-250 ${
              open ? "opacity-0 scale-50 rotate-45" : "opacity-100 scale-100 rotate-0"
            }`}
          >
            <ShareIcon />
          </span>
          <span
            className={`absolute inset-0 transition-all duration-250 ${
              open ? "opacity-100 scale-100 rotate-0" : "opacity-0 scale-50 -rotate-45"
            }`}
          >
            <XIcon />
          </span>
        </span>

        {/* Label */}
        <span className="relative overflow-hidden" style={{ minWidth: "3rem" }}>
          <span className={`block transition-all duration-200 ${open ? "-translate-y-full opacity-0" : "translate-y-0 opacity-100"}`}>
            {label}
          </span>
          <span className={`absolute inset-0 block transition-all duration-200 ${open ? "translate-y-0 opacity-100" : "translate-y-full opacity-0"}`}>
            {label}
          </span>
        </span>
      </button>
    </div>
  );
}
