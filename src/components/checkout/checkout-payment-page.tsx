"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePreferences } from "@/components/ui/preferences-provider";
import { loadCheckoutDraft, clearCheckoutDraft, type CheckoutDraftItem } from "@/lib/checkout-draft";
import { getPublicCheckoutApiBaseUrl } from "@/lib/api/checkout";
import { getBackendAuthToken } from "@/lib/auth-token";
import { listenerFetch } from "@/lib/api-base-url";

type Method = "card" | "bank" | "mobile";

// ── Helpers ──────────────────────────────────────────────────────────────────
function detectCard(num: string): "visa" | "mastercard" | "amex" | null {
  const n = num.replace(/\s/g, "");
  if (n.startsWith("4")) return "visa";
  if (/^5[1-5]/.test(n) || /^2[2-7]/.test(n)) return "mastercard";
  if (/^3[47]/.test(n)) return "amex";
  return null;
}

function formatCardNumber(raw: string, type: ReturnType<typeof detectCard>) {
  const digits = raw.replace(/\D/g, "").slice(0, type === "amex" ? 15 : 16);
  if (type === "amex") return digits.replace(/(\d{4})(\d{6})(\d{5})/, "$1 $2 $3").trim();
  return digits.replace(/(\d{4})(?=\d)/g, "$1 ").trim();
}

function formatExpiry(raw: string) {
  const digits = raw.replace(/\D/g, "").slice(0, 4);
  if (digits.length >= 3) return digits.slice(0, 2) + " / " + digits.slice(2);
  return digits;
}

function fmt(amount: number, currency: string) {
  const formattedAmount = new Intl.NumberFormat("fr-FR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
  const normalizedAmount = formattedAmount.replace(/\u202f/g, " ");
  const sym = currency === "EUR" ? "€" : currency;
  return `${normalizedAmount} ${sym}`;
}

// ── Icons (SVG only, no emoji) ────────────────────────────────────────────────
function LockIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}>
      <rect x="3" y="11" width="18" height="11" rx="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" strokeLinecap="round" />
    </svg>
  );
}

function ChevronLeft({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CreditCardIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}>
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <path d="M2 10h20" strokeLinecap="round" />
    </svg>
  );
}

function BankIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}>
      <path d="M3 21h18M3 10h18M5 6l7-3 7 3M4 10v11M8 10v11M12 10v11M16 10v11M20 10v11" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function PhoneIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}>
      <rect x="5" y="2" width="14" height="20" rx="2" />
      <circle cx="12" cy="17" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function TicketIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}>
      <path d="M2 9a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v1.5a1.5 1.5 0 0 0 0 3V15a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-1.5a1.5 1.5 0 0 0 0-3V9z" strokeLinejoin="round" />
    </svg>
  );
}

function BoxIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}>
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
      <path d="M3.27 6.96 12 12.01l8.73-5.05M12 22.08V12" strokeLinecap="round" />
    </svg>
  );
}

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className={className}>
      <path d="M20 6 9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function EyeIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}>
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function EyeOffIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}>
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  );
}

function VisaLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 16" className={className} aria-label="Visa">
      <text x="0" y="13" fontFamily="Arial, sans-serif" fontSize="16" fontWeight="900" fill="#1a1f71" letterSpacing="-0.5">VISA</text>
    </svg>
  );
}

function MastercardLogo() {
  return (
    <span className="flex items-center">
      <span className="h-5 w-5 rounded-full bg-[#eb001b]" />
      <span className="-ml-2.5 h-5 w-5 rounded-full bg-[#f79e1b] opacity-90 mix-blend-screen" />
    </span>
  );
}

function AmexLogo({ className }: { className?: string }) {
  return (
    <span className={`rounded bg-[#2e77bc] px-1.5 py-0.5 text-[10px] font-black tracking-wider text-white ${className ?? ""}`}>AMEX</span>
  );
}

function CardBrandIcon({ type }: { type: ReturnType<typeof detectCard> }) {
  if (type === "visa") return <VisaLogo className="h-4 w-10" />;
  if (type === "mastercard") return <MastercardLogo />;
  if (type === "amex") return <AmexLogo />;
  return <CreditCardIcon className="h-5 w-5 opacity-30" />;
}

// ── Pay button shared ─────────────────────────────────────────────────────────
function PayButton({ loading, label, loadingLabel }: { loading: boolean; label: string; loadingLabel: string }) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-brand-600 py-3.5 text-sm font-semibold text-white transition hover:bg-brand-700 active:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {loading ? (
        <>
          <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" strokeLinecap="round" />
          </svg>
          {loadingLabel}
        </>
      ) : label}
    </button>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
export function CheckoutPaymentPage() {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";

  const [method, setMethod] = useState<Method>("card");
  const [card, setCard] = useState({ number: "", expiry: "", cvv: "", name: "" });
  const [bank, setBank] = useState({ iban: "", bic: "", name: "" });
  const [mobile, setMobile] = useState({ phone: "", operator: "orange" });
  const [cvvVisible, setCvvVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [paid, setPaid] = useState(false);
  const [payError, setPayError] = useState<string | null>(null);
  const cardRef = useRef<HTMLInputElement>(null);

  const [orderItems, setOrderItems] = useState<CheckoutDraftItem[]>([]);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [draftFrom, setDraftFrom] = useState<"cart" | "tickets" | null>(null);
  const [orderRef, setOrderRef] = useState("RG-........");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("order_id");
    if (id) { setOrderId(id); setOrderRef(id); }

    const draft = loadCheckoutDraft();
    if (draft) {
      setOrderItems(draft.items);
      setDraftFrom(draft.from);
      if (draft.orderId && !id) { setOrderId(draft.orderId); setOrderRef(draft.orderId); }
    }

    if (!id && !draft?.orderId) {
      setOrderRef(`RG-${crypto.randomUUID().replace(/-/g, "").slice(0, 8).toUpperCase()}`);
    }
  }, []);

  const subtotal = orderItems.reduce((s, i) => s + i.price * i.qty, 0);
  const platformFee = Math.round(subtotal * 0.05 * 100) / 100;
  const total = subtotal + platformFee;
  const currency = orderItems[0]?.currency ?? "EUR";
  const cardType = detectCard(card.number);
  const fr = locale === "fr";

  const copy = fr
    ? {
        back: "Retour",
        secure: "Paiement sécurisé",
        ref: "Réf.",
        methodCard: "Carte",
        methodBank: "Virement",
        methodMobile: "Mobile Money",
        cardNumber: "Numéro de carte",
        cardNumberPh: "1234 5678 9012 3456",
        expiry: "Expiration",
        expiryPh: "MM / AA",
        cvv: "CVV",
        cvvPh: "123",
        name: "Nom sur la carte",
        namePh: "JOHN DOE",
        iban: "IBAN",
        bic: "BIC / SWIFT",
        bankName: "Nom du titulaire",
        phone: "Numéro de téléphone",
        operator: "Opérateur",
        orderSummary: "Récapitulatif",
        subtotal: "Sous-total",
        fee: "Frais de service (5 %)",
        total: "Total dû",
        cta: "Payer",
        ctaLoading: "Traitement…",
        successTitle: "Paiement confirmé",
        successSub: "Votre commande a été validée.",
        successBtn: "Voir ma commande",
        taxNote: "Montant TTC",
      }
    : {
        back: "Back",
        secure: "Secure checkout",
        ref: "Ref.",
        methodCard: "Card",
        methodBank: "Bank transfer",
        methodMobile: "Mobile Money",
        cardNumber: "Card number",
        cardNumberPh: "1234 5678 9012 3456",
        expiry: "Expiry",
        expiryPh: "MM / YY",
        cvv: "CVV",
        cvvPh: "123",
        name: "Name on card",
        namePh: "JOHN DOE",
        iban: "IBAN",
        bic: "BIC / SWIFT",
        bankName: "Account holder",
        phone: "Phone number",
        operator: "Operator",
        orderSummary: "Order summary",
        subtotal: "Subtotal",
        fee: "Service fee (5%)",
        total: "Total due",
        cta: "Pay now",
        ctaLoading: "Processing…",
        successTitle: "Payment confirmed",
        successSub: "Your order has been validated.",
        successBtn: "View my order",
        taxNote: "Includes all taxes",
      };

  // ── Design tokens ──────────────────────────────────────────────────────────
  const bg        = isDark
    ? "bg-[radial-gradient(circle_at_top,rgba(120, 241, 39,0.12),transparent_26%),linear-gradient(180deg,#09090b_0%,#0f1117_100%)]"
    : "bg-[radial-gradient(circle_at_top,rgba(120, 241, 39,0.08),transparent_24%),linear-gradient(180deg,#fcfcfd_0%,#f3f4f6_100%)]";
  const surface   = isDark ? "bg-[#16181f]/92 border-white/8" : "bg-white/92 border-[#e3e8ee]";
  const inputCls  = isDark
    ? "w-full rounded-xl border border-white/12 bg-[#1e2130] px-3.5 py-3 text-sm text-white placeholder-zinc-600 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
    : "w-full rounded-xl border border-[#d1d5db] bg-white px-3.5 py-3 text-sm text-[#1a1f2e] placeholder-[#9ca3af] outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15";
  const labelCls  = isDark
    ? "mb-1.5 block text-xs font-medium text-zinc-400"
    : "mb-1.5 block text-xs font-medium text-[#6b7280]";
  const muted     = isDark ? "text-zinc-500"   : "text-[#6b7280]";
  const mutedFg   = isDark ? "text-zinc-400"   : "text-[#374151]";
  const divider   = isDark ? "border-white/8"  : "border-[#e5e7eb]";
  const tabActive = isDark
    ? "border-brand-500/30 bg-brand-500/15 text-white shadow-[0_16px_30px_-24px_rgba(236,72,153,0.85)]"
    : "border-brand-300 bg-white text-[#111827] shadow-[0_16px_30px_-24px_rgba(236,72,153,0.35)]";
  const tabInactive = isDark
    ? "border-transparent text-zinc-500 hover:text-zinc-300 hover:bg-white/5"
    : "border-transparent text-[#6b7280] hover:text-[#374151] hover:bg-[#f3f4f6]";
  const surfaceItem = isDark ? "bg-[#1e2130]" : "bg-[#f9fafb]";
  const displayCardNumber = card.number || "1234 5678 9012 3456";
  const displayCardName = card.name || copy.namePh;
  const displayCardExpiry = card.expiry || copy.expiryPh;

  async function handlePay(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setPayError(null);

    if (orderId) {
      // Real API call — works for all flows (cart, tickets, etc.)
      const apiBaseUrl = getPublicCheckoutApiBaseUrl();
      const token = getBackendAuthToken();
      try {
        if (!apiBaseUrl || !token) throw new Error(fr ? "Configuration API manquante." : "Missing API configuration.");
        const res = await listenerFetch(`${apiBaseUrl}/orders/${orderId}/pay`, {
          method: "POST",
          headers: {
            "Accept": "application/json",
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`,
          },
          body: JSON.stringify({}),
        });
        const payload = await res.json().catch(() => ({})) as Record<string, unknown>;
        if (!res.ok) {
          const msg = typeof payload.message === "string" ? payload.message : null;
          if (res.status === 403) throw new Error(fr ? "Vous n'êtes pas autorisé à payer cette commande." : "You are not authorized to pay this order.");
          if (res.status === 404) throw new Error(fr ? "Commande introuvable." : "Order not found.");
          if (res.status === 422) throw new Error(msg ?? (fr ? "Cette commande ne peut pas être payée (état invalide)." : "This order cannot be paid (invalid state)."));
          throw new Error(msg ?? `Payment failed (${res.status}).`);
        }
        clearCheckoutDraft();
        setPaid(true);
      } catch (err) {
        setPayError(err instanceof Error ? err.message : (fr ? "Erreur de paiement." : "Payment failed."));
        setLoading(false);
        return;
      }
    } else {
      // No order ID yet (direct ticket flow without prior checkout creation) — simulate
      await new Promise<void>((r) => setTimeout(r, 2200));
      clearCheckoutDraft();
      setPaid(true);
    }
    setLoading(false);
  }

  // ── Success screen ──────────────────────────────────────────────────────────
  if (paid) {
    return (
      <div className={`flex min-h-screen items-center justify-center p-4 ${bg}`}>
        <div className={`relative w-full max-w-md overflow-hidden rounded-[2rem] border p-8 text-center shadow-[0_32px_80px_-42px_rgba(15,23,42,0.35)] ${surface}`}>
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <span className="absolute left-1/2 top-0 h-40 w-40 -translate-x-1/2 rounded-full bg-brand-600/12 blur-3xl" />
            <span className="absolute left-[-10%] top-8 h-px w-[40%] bg-[linear-gradient(90deg,transparent,rgba(236,72,153,0.55),transparent)] animate-[rg-loader-scan_1.2s_ease-in-out_infinite]" />
            {[
              { className: "left-[8%] top-[14%] bg-brand-500", x: "-10px", y: "54px", rotate: "180deg" },
              { className: "left-[18%] top-[8%] bg-amber-400", x: "14px", y: "62px", rotate: "240deg" },
              { className: "left-[28%] top-[18%] bg-sky-400", x: "-24px", y: "68px", rotate: "220deg" },
              { className: "left-[36%] top-[10%] bg-rose-300", x: "18px", y: "56px", rotate: "210deg" },
              { className: "left-[6%] top-[32%] bg-cyan-300", x: "-16px", y: "58px", rotate: "250deg" },
              { className: "right-[22%] top-[10%] bg-emerald-400", x: "18px", y: "58px", rotate: "210deg" },
              { className: "right-[10%] top-[18%] bg-fuchsia-400", x: "-12px", y: "64px", rotate: "260deg" },
              { className: "right-[6%] top-[12%] bg-orange-300", x: "14px", y: "52px", rotate: "200deg" },
              { className: "right-[32%] top-[14%] bg-lime-300", x: "-20px", y: "66px", rotate: "240deg" },
              { className: "left-[14%] top-[28%] bg-white/70", x: "10px", y: "48px", rotate: "170deg" },
              { className: "right-[16%] top-[30%] bg-brand-300", x: "-18px", y: "52px", rotate: "230deg" },
              { className: "right-[28%] top-[22%] bg-yellow-300", x: "22px", y: "60px", rotate: "200deg" },
              { className: "left-[24%] top-[34%] bg-violet-300", x: "-14px", y: "62px", rotate: "220deg" },
              { className: "right-[24%] top-[36%] bg-pink-300", x: "16px", y: "58px", rotate: "260deg" },
            ].map((particle, index) => (
              <span
                key={`${particle.className}-${index}`}
                className={`absolute h-2.5 w-2.5 rounded-sm ${particle.className}`}
                style={{
                  ["--rg-confetti-x" as string]: particle.x,
                  ["--rg-confetti-y" as string]: particle.y,
                  ["--rg-confetti-rotate" as string]: particle.rotate,
                  animation: `rg-confetti-burst ${920 + index * 70}ms cubic-bezier(0.22,1,0.36,1) ${index * 110}ms infinite`,
                }}
              />
            ))}
          </div>
          <div className={`relative mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full animate-[rg-card-rise_700ms_ease-out_both] ${isDark ? "bg-brand-600/14" : "bg-brand-50"}`}>
            <span className={`absolute inset-0 rounded-full border ${isDark ? "border-brand-500/20" : "border-brand-200"}`} />
            <span className={`absolute inset-[0.4rem] rounded-full border ${isDark ? "border-brand-500/15" : "border-brand-200/80"}`} />
            <CheckIcon className="relative z-10 h-9 w-9 text-brand-600" />
          </div>
          <p className={`animate-[rg-card-rise_760ms_ease-out_both] text-[11px] uppercase tracking-[0.26em] ${muted}`}>{copy.secure}</p>
          <h1 className="mt-3 animate-[rg-card-rise_820ms_ease-out_both] text-2xl font-black tracking-tight">{copy.successTitle}</h1>
          <p className={`mt-2 animate-[rg-card-rise_900ms_ease-out_both] text-sm ${muted}`}>{copy.successSub}</p>
          <p className={`mt-2 animate-[rg-card-rise_980ms_ease-out_both] font-mono text-xs ${muted}`}>{copy.ref} {orderRef}</p>
          {total > 0 && (
            <p className="mt-6 animate-[rg-card-rise_1.05s_ease-out_both] text-4xl font-black tracking-tight">{fmt(total, currency)}</p>
          )}
          <Link
            href={orderId ? `/checkout/success?order_id=${encodeURIComponent(orderId)}` : "/purchases"}
            className="mt-8 block animate-[rg-card-rise_1.12s_ease-out_both] rounded-xl bg-brand-600 py-3 text-sm font-semibold text-white transition hover:bg-brand-700"
          >
            {copy.successBtn}
          </Link>
        </div>
      </div>
    );
  }

  const payLabel = total > 0 ? `${copy.cta} — ${fmt(total, currency)}` : copy.cta;

  return (
    <div className={`min-h-screen ${bg}`}>
      {/* ── Header ──────────────────────────────────────────────────────────── */}
      <header className={`sticky top-0 z-10 border-b ${divider} ${isDark ? "bg-[#0d0f14]/88 backdrop-blur-xl" : "bg-white/88 backdrop-blur-xl"}`}>
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
          <Link href="/product_cart" className={`flex items-center gap-1 text-sm transition hover:opacity-70 ${muted}`}>
            <ChevronLeft className="h-4 w-4" />
            {copy.back}
          </Link>

          <div className={`flex items-center gap-1.5 text-xs font-medium ${muted}`}>
            <LockIcon className="h-3.5 w-3.5" />
            {copy.secure}
          </div>

          <span className={`font-mono text-xs ${muted}`}>{orderRef}</span>
        </div>
      </header>

      {/* ── Layout ──────────────────────────────────────────────────────────── */}
      <main className="mx-auto max-w-5xl px-4 py-8 lg:grid lg:grid-cols-[1fr_360px] lg:gap-8">

        {/* ── Left: payment form ────────────────────────────────────────────── */}
        <div className={`rounded-[1.75rem] border p-6 md:p-8 shadow-[0_28px_70px_-42px_rgba(15,23,42,0.28)] ${surface}`}>

          <div className="mb-8 flex flex-col gap-5 border-b border-black/5 pb-6 dark:border-white/10 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className={`text-[11px] uppercase tracking-[0.26em] ${muted}`}>{copy.secure}</p>
              <h1 className="mt-3 text-2xl font-black tracking-tight md:text-3xl">
                {fr ? "Finaliser votre paiement" : "Complete your payment"}
              </h1>
              <p className={`mt-2 max-w-xl text-sm leading-7 ${muted}`}>
                {fr
                  ? "Choisissez un mode de paiement, confirmez vos informations puis validez la commande."
                  : "Choose a payment method, confirm your details, and validate the order."}
              </p>
            </div>
            <div className={`inline-flex w-fit items-center gap-2 rounded-full border px-3 py-2 text-xs font-semibold ${isDark ? "border-white/10 bg-white/5 text-zinc-300" : "border-stone-200 bg-stone-50 text-stone-700"}`}>
              <LockIcon className="h-3.5 w-3.5" />
              {fr ? "Checkout protege" : "Protected checkout"}
            </div>
          </div>

          {/* Method selector */}
          <div className={`mb-6 grid grid-cols-1 gap-2 rounded-[1.25rem] border p-2 sm:grid-cols-3 ${isDark ? "border-white/8 bg-white/4" : "border-[#e5e7eb] bg-[#f3f4f6]"}`}>
            {([
              { id: "card",   icon: CreditCardIcon, label: copy.methodCard },
              { id: "mobile", icon: PhoneIcon,      label: copy.methodMobile },
            ] as { id: Method; icon: React.FC<{ className?: string }>; label: string }[]).map(({ id, icon: Icon, label }) => (
              <button
                key={id}
                type="button"
                onClick={() => setMethod(id)}
                className={`flex items-center justify-center gap-2 rounded-xl border py-3 text-xs font-medium transition ${method === id ? tabActive : tabInactive}`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{label}</span>
              </button>
            ))}
          </div>

          {method === "card" ? (
            <div className={`mb-6 overflow-hidden rounded-[1.5rem] border p-5 ${isDark ? "border-white/10 bg-[linear-gradient(135deg,rgba(236,72,153,0.24),rgba(79,70,229,0.18),rgba(255,255,255,0.04))]" : "border-[#e8d7e6] bg-[linear-gradient(135deg,rgba(236,72,153,0.16),rgba(79,70,229,0.12),rgba(255,255,255,0.92))]"}`}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className={`text-[11px] uppercase tracking-[0.22em] ${isDark ? "text-white/60" : "text-stone-600"}`}>{fr ? "Aperçu carte" : "Card preview"}</p>
                  <p className={`mt-4 font-mono text-xl tracking-[0.28em] ${isDark ? "text-white" : "text-stone-950"}`}>{displayCardNumber}</p>
                </div>
                <div className="shrink-0">
                  <CardBrandIcon type={cardType} />
                </div>
              </div>
              <div className="mt-8 flex items-end justify-between gap-4">
                <div className="min-w-0">
                  <p className={`text-[10px] uppercase tracking-[0.2em] ${isDark ? "text-white/50" : "text-stone-500"}`}>{copy.name}</p>
                  <p className={`mt-1 truncate font-mono text-sm uppercase tracking-[0.16em] ${isDark ? "text-white/90" : "text-stone-800"}`}>{displayCardName}</p>
                </div>
                <div className="shrink-0 text-right">
                  <p className={`text-[10px] uppercase tracking-[0.2em] ${isDark ? "text-white/50" : "text-stone-500"}`}>{copy.expiry}</p>
                  <p className={`mt-1 font-mono text-sm ${isDark ? "text-white/90" : "text-stone-800"}`}>{displayCardExpiry}</p>
                </div>
              </div>
            </div>
          ) : null}

          <form onSubmit={(e) => void handlePay(e)} className="space-y-4">

            {/* Card form */}
            {method === "card" && (
              <>
                <div>
                  <label className={labelCls}>{copy.cardNumber}</label>
                  <div className="relative">
                    <input
                      ref={cardRef}
                      required
                      inputMode="numeric"
                      placeholder={copy.cardNumberPh}
                      value={card.number}
                      onChange={(e) => setCard((c) => ({ ...c, number: formatCardNumber(e.target.value, cardType) }))}
                      className={`${inputCls} pr-14 font-mono tracking-wider`}
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                      <CardBrandIcon type={cardType} />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelCls}>{copy.expiry}</label>
                    <input
                      required
                      inputMode="numeric"
                      placeholder={copy.expiryPh}
                      value={card.expiry}
                      onChange={(e) => setCard((c) => ({ ...c, expiry: formatExpiry(e.target.value) }))}
                      className={`${inputCls} font-mono tracking-wider`}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>{copy.cvv}</label>
                    <div className="relative">
                      <input
                        required
                        inputMode="numeric"
                        type={cvvVisible ? "text" : "password"}
                        placeholder={copy.cvvPh}
                        maxLength={cardType === "amex" ? 4 : 3}
                        value={card.cvv}
                        onChange={(e) => setCard((c) => ({ ...c, cvv: e.target.value.replace(/\D/g, "").slice(0, cardType === "amex" ? 4 : 3) }))}
                        className={`${inputCls} pr-10 font-mono`}
                      />
                      <button
                        type="button"
                        tabIndex={-1}
                        onClick={() => setCvvVisible((v) => !v)}
                        className={`absolute right-3 top-1/2 -translate-y-1/2 transition hover:opacity-80 ${muted}`}
                      >
                        {cvvVisible ? <EyeOffIcon className="h-4 w-4" /> : <EyeIcon className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                </div>

                <div>
                  <label className={labelCls}>{copy.name}</label>
                  <input
                    required
                    placeholder={copy.namePh}
                    value={card.name}
                    onChange={(e) => setCard((c) => ({ ...c, name: e.target.value.toUpperCase() }))}
                    className={`${inputCls} font-mono uppercase tracking-widest`}
                  />
                </div>
              </>
            )}

            {/* Bank transfer form */}
            {method === "bank" && (
              <>
                <div>
                  <label className={labelCls}>{copy.iban}</label>
                  <input required placeholder="FR76 3000 6000 0112 3456 7890 189" value={bank.iban} onChange={(e) => setBank((b) => ({ ...b, iban: e.target.value.toUpperCase() }))} className={`${inputCls} font-mono`} />
                </div>
                <div>
                  <label className={labelCls}>{copy.bic}</label>
                  <input required placeholder="BNPAFRPPXXX" value={bank.bic} onChange={(e) => setBank((b) => ({ ...b, bic: e.target.value.toUpperCase() }))} className={`${inputCls} font-mono tracking-widest`} />
                </div>
                <div>
                  <label className={labelCls}>{copy.bankName}</label>
                  <input required placeholder="John Doe" value={bank.name} onChange={(e) => setBank((b) => ({ ...b, name: e.target.value }))} className={inputCls} />
                </div>
              </>
            )}

            {/* Mobile Money form */}
            {method === "mobile" && (
              <>
                <div>
                  <label className={labelCls}>{copy.operator}</label>
                  <div className={`flex rounded-lg border p-1 ${isDark ? "border-white/8 bg-white/4" : "border-[#e5e7eb] bg-[#f3f4f6]"}`}>
                    {[
                      { id: "orange", label: "Orange Money" },
                      { id: "mtn",    label: "MTN MoMo" },
                      { id: "wave",   label: "Wave" },
                    ].map((op) => (
                      <button
                        key={op.id}
                        type="button"
                        onClick={() => setMobile((m) => ({ ...m, operator: op.id }))  }
                        className={`flex-1 rounded-md border py-2 text-xs font-medium transition ${mobile.operator === op.id ? tabActive : tabInactive}`}
                      >
                        {op.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className={labelCls}>{copy.phone}</label>
                  <div className="flex gap-2">
                    <span className={`flex items-center rounded-md border px-3 text-sm ${isDark ? "border-white/12 bg-[#1e2130] text-zinc-400" : "border-[#d1d5db] bg-[#f9fafb] text-[#6b7280]"}`}>
                      +225
                    </span>
                    <input
                      required
                      inputMode="tel"
                      placeholder="07 07 07 07 07"
                      value={mobile.phone}
                      onChange={(e) => setMobile((m) => ({ ...m, phone: e.target.value }))}
                      className={`${inputCls} flex-1 font-mono`}
                    />
                  </div>
                </div>
                <p className={`rounded-xl border px-4 py-3 text-xs ${isDark ? "border-white/8 bg-white/4 text-zinc-400" : "border-[#e5e7eb] bg-[#f9fafb] text-[#6b7280]"}`}>
                  {fr
                    ? "Une notification sera envoyée sur votre téléphone pour confirmer le paiement."
                    : "A notification will be sent to your phone to confirm the payment."}
                </p>
              </>
            )}

            {/* Error */}
            {payError && (
              <p className="rounded-lg border border-red-400/20 bg-red-500/10 px-4 py-3 text-xs text-red-400">{payError}</p>
            )}

            {/* Mobile CTA */}
            <div className="pt-1 lg:hidden">
              <PayButton loading={loading} label={payLabel} loadingLabel={copy.ctaLoading} />
            </div>
          </form>

          {/* Trust badges */}
          <div className={`mt-7 flex flex-wrap items-center justify-center gap-5 border-t pt-6 ${divider}`}>
            {[
              fr ? "Chiffrement SSL 256 bits" : "256-bit SSL",
              fr ? "Données sécurisées" : "Secured data",
              fr ? "Aucune donnée stockée" : "No card stored",
            ].map((label) => (
              <div key={label} className={`flex items-center gap-1.5 text-[11px] ${muted}`}>
                <LockIcon className="h-3 w-3 shrink-0" />
                {label}
              </div>
            ))}
          </div>
        </div>

        {/* ── Right: order summary ─────────────────────────────────────────── */}
        <div className="mt-5 lg:mt-0">
          <div className={`overflow-hidden rounded-[1.75rem] border ${surface} shadow-[0_28px_70px_-42px_rgba(15,23,42,0.28)] lg:sticky lg:top-24`}>
            <div className={`h-1.5 w-full ${isDark ? "bg-[linear-gradient(90deg,rgba(236,72,153,0.9),rgba(79,70,229,0.9),rgba(255,255,255,0.35))]" : "bg-[linear-gradient(90deg,rgba(236,72,153,0.75),rgba(79,70,229,0.7),rgba(15,23,42,0.18))]"}`} />

            {/* Summary header */}
            <div className={`border-b px-5 py-5 ${divider}`}>
              <p className={`text-[11px] font-semibold uppercase tracking-[0.2em] ${muted}`}>{copy.orderSummary}</p>
              <p className={`mt-2 text-sm ${muted}`}>{fr ? "Verification finale avant validation." : "Final check before confirmation."}</p>
            </div>

            {/* Items */}
            <div className="px-5 py-4">
              {orderItems.length > 0 ? (
                <ul className="space-y-4">
                  {orderItems.map((item) => (
                    <li key={item.id} className="flex items-center gap-3 rounded-2xl border border-black/5 p-3 dark:border-white/5">
                      {/* Thumbnail */}
                      <div className="relative shrink-0">
                        {item.imageUrl ? (
                          <img src={item.imageUrl} alt={item.label} className="h-12 w-12 rounded-lg object-cover" />
                        ) : (
                          <div className={`flex h-12 w-12 items-center justify-center rounded-lg ${surfaceItem}`}>
                            {draftFrom === "tickets"
                              ? <TicketIcon className={`h-5 w-5 ${muted}`} />
                              : <BoxIcon    className={`h-5 w-5 ${muted}`} />
                            }
                          </div>
                        )}
                        <span className={`absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${isDark ? "bg-white text-black" : "bg-[#111827] text-white"}`}>
                          {item.qty}
                        </span>
                      </div>

                      {/* Labels */}
                      <div className="min-w-0 flex-1">
                        <p className={`truncate text-sm font-medium ${mutedFg}`}>{item.label}</p>
                        {item.sublabel && (
                          <p className={`truncate text-xs ${muted}`}>{item.sublabel}</p>
                        )}
                      </div>

                      {/* Price */}
                      <p className={`shrink-0 text-sm font-semibold ${mutedFg}`}>
                        {item.price > 0 ? fmt(item.price * item.qty, item.currency) : (fr ? "Gratuit" : "Free")}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className={`text-sm ${muted}`}>{fr ? "Chargement…" : "Loading…"}</p>
              )}
            </div>

            {/* Amounts */}
            <div className={`border-t px-5 py-4 ${divider}`}>
              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <span className={muted}>{copy.subtotal}</span>
                  <span className={mutedFg}>{fmt(subtotal, currency)}</span>
                </div>
                <div className="flex justify-between">
                  <span className={muted}>{copy.fee}</span>
                  <span className={mutedFg}>{fmt(platformFee, currency)}</span>
                </div>
              </div>
            </div>

            {/* Total */}
            <div className={`border-t px-5 py-5 ${divider}`}>
              <div className="flex items-baseline justify-between">
                <span className="text-sm font-semibold">{copy.total}</span>
                <span className="text-2xl font-black tracking-tight">{fmt(total, currency)}</span>
              </div>
              <p className={`mt-0.5 text-right text-xs ${muted}`}>{copy.taxNote}</p>
            </div>

            {/* Desktop CTA */}
            <div className="hidden px-5 pb-5 lg:block">
              <form onSubmit={(e) => void handlePay(e)}>
                {payError && (
                  <p className="mb-3 rounded-lg border border-red-400/20 bg-red-500/10 px-4 py-3 text-xs text-red-400">{payError}</p>
                )}
                <PayButton loading={loading} label={payLabel} loadingLabel={copy.ctaLoading} />
              </form>
              <div className={`mt-4 rounded-2xl border px-4 py-3 ${isDark ? "border-white/8 bg-white/4" : "border-stone-200 bg-stone-50"}`}>
                <div className="flex items-center justify-between gap-3 text-xs">
                  <span className={muted}>{fr ? "Commande" : "Order"}</span>
                  <span className="font-mono font-semibold">{orderRef}</span>
                </div>
              </div>
              <p className={`mt-3 flex items-center justify-center gap-1.5 text-center text-[11px] ${muted}`}>
                <LockIcon className="h-3 w-3 shrink-0" />
                {fr ? "Données chiffrées · Aucun stockage de carte" : "Encrypted · Card data never stored"}
              </p>
            </div>
          </div>
        </div>

      </main>
    </div>
  );
}
