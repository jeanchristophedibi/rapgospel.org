"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ImageWithFallback } from "@/components/ui/image-with-fallback";
import { BackLink } from "@/components/ui/back-link";
import { usePreferences } from "@/components/ui/preferences-provider";
import { NavbarSection } from "@/components/sections/navbar-section";
import { FooterSection } from "@/components/sections/footer-section";
import { getBackendAuthToken } from "@/lib/auth-token";
import { getPublicPurchasesApiBaseUrl, mapPurchaseDetail, type PurchaseDetail } from "@/lib/api/purchases";
import { saveCheckoutDraft } from "@/lib/checkout-draft";
import { buildCurrencyUrl, formatMoney } from "@/lib/currency";
import { listenerFetch } from "@/lib/api-base-url";

export function PurchaseDetailPage({ id, embedded = false }: { id: string; embedded?: boolean }) {
  const { theme, locale, currency } = usePreferences();
  const isDark = theme === "dark";
  const router = useRouter();
  const [purchase, setPurchase] = useState<PurchaseDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [refundLoading, setRefundLoading] = useState(false);
  const [refundDone, setRefundDone] = useState(false);
  const [refundError, setRefundError] = useState<string | null>(null);
  const [invoiceLoading, setInvoiceLoading] = useState(false);

  const copy = locale === "fr"
    ? {
        back: "Mes achats", title: "Detail de la commande", ref: "Reference", date: "Date",
        type: "Type", amount: "Montant", status: "Statut", artist: "Vendeur",
        summary: "Resume",
        actions: "Actions",
        download: "Télécharger", invoice: "Télécharger la facture", contact: "Contacter le vendeur",
        refund: "Demander un remboursement",
        refundDone: "Remboursement demandé",
        refundConfirm: "Confirmer la demande de remboursement ?",
        payNow: "Payer maintenant",
        waitingSeller: "En attente de la confirmation du vendeur",
        loading: "Chargement de l'achat...",
        failed: "Impossible de charger cet achat.",
        authRequired: "Vous devez etre connecte pour voir cet achat.",
        invoiceMissing: "Facture non disponible pour le moment.",
      }
    : {
        back: "My purchases", title: "Order detail", ref: "Reference", date: "Date",
        type: "Type", amount: "Amount", status: "Status", artist: "Seller",
        summary: "Summary",
        actions: "Actions",
        download: "Download", invoice: "Download invoice", contact: "Contact seller",
        refund: "Request a refund",
        refundDone: "Refund requested",
        refundConfirm: "Confirm refund request?",
        payNow: "Pay now",
        waitingSeller: "Waiting for seller confirmation",
        loading: "Loading purchase...",
        failed: "Unable to load this purchase.",
        authRequired: "You need to be signed in to view this purchase.",
        invoiceMissing: "Invoice not available yet.",
      };

  useEffect(() => {
    const apiBaseUrl = getPublicPurchasesApiBaseUrl();
    const token = getBackendAuthToken();

    if (!apiBaseUrl) {
      setErrorMessage("Missing NEXT_PUBLIC_RAPGOSPEL_API_URL configuration.");
      setIsLoading(false);
      return;
    }

    if (!token) {
      setErrorMessage(copy.authRequired);
      setIsLoading(false);
      return;
    }

    const controller = new AbortController();
    setIsLoading(true);
    setErrorMessage(null);

    listenerFetch(buildCurrencyUrl(`${apiBaseUrl}/purchases/${id}`, currency), {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(response.status === 401 ? copy.authRequired : `Unable to load purchase (${response.status}).`);
        }

        return response.json() as Promise<Record<string, unknown>>;
      })
      .then((payload) => {
        setPurchase(mapPurchaseDetail(payload));
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }

        setPurchase(null);
        setErrorMessage(error instanceof Error ? error.message : copy.failed);
      })
      .finally(() => {
        setIsLoading(false);
      });

    return () => controller.abort();
  }, [copy.authRequired, copy.failed, currency, id]);

  // ── Actions ────────────────────────────────────────────────────────────────
  function handlePayNow() {
    if (!purchase) return;
    const orderId = purchase.order_reference ?? purchase.id;
    saveCheckoutDraft({
      from: "cart",
      orderId,
      items: [{
        id: purchase.id,
        label: purchase.title,
        sublabel: purchase.artist,
        imageUrl: purchase.image,
        qty: 1,
        price: purchase.amount,
        currency: purchase.currency,
      }],
    });
    router.push(`/checkout/payment?order_id=${encodeURIComponent(orderId)}`);
  }

  async function handleDownloadInvoice() {
    if (!purchase) return;
    const token = getBackendAuthToken();
    const apiBaseUrl = getPublicPurchasesApiBaseUrl();
    if (!token || !apiBaseUrl) {
      alert(copy.invoiceMissing);
      return;
    }
    setInvoiceLoading(true);
    try {
      // Use invoice_url from payload if available, otherwise build it
      const invoiceUrl = purchase.invoice_url
        ?? `${apiBaseUrl}/orders/${encodeURIComponent(purchase.order_reference ?? purchase.id)}/invoice`;

      const res = await listenerFetch(buildCurrencyUrl(invoiceUrl, currency), {
        headers: { Accept: "text/html,application/json", Authorization: `Bearer ${token}` },
      });
      if (res.status === 403) throw new Error(locale === "fr" ? "Accès refusé." : "Access denied.");
      if (res.status === 404) throw new Error(locale === "fr" ? "Facture introuvable." : "Invoice not found.");
      if (!res.ok) throw new Error();

      const blob = await res.blob();
      const objectUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = objectUrl;
      a.download = `invoice-${purchase.order_reference ?? purchase.id}.html`;
      a.click();
      URL.revokeObjectURL(objectUrl);
    } catch (err) {
      alert(err instanceof Error ? err.message : copy.invoiceMissing);
    } finally {
      setInvoiceLoading(false);
    }
  }

  async function handleRefund() {
    if (!purchase || !confirm(copy.refundConfirm)) return;
    const apiBaseUrl = getPublicPurchasesApiBaseUrl();
    const token = getBackendAuthToken();
    setRefundLoading(true);
    setRefundError(null);
    try {
      if (!apiBaseUrl || !token) throw new Error();
      const res = await listenerFetch(buildCurrencyUrl(`${apiBaseUrl}/purchases/${id}/refund`, currency), {
        method: "POST",
        headers: { Accept: "application/json", Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error();
      setRefundDone(true);
    } catch {
      setRefundError(locale === "fr" ? "Erreur lors de la demande." : "Could not submit refund request.");
    } finally {
      setRefundLoading(false);
    }
  }

  const bg = isDark ? "bg-zinc-950 text-white" : "bg-stone-50 text-stone-950";
  const card = isDark ? "rounded-[1.75rem] border border-white/10 bg-zinc-950/85 p-5 sm:p-6" : "rounded-[1.75rem] border border-stone-200 bg-white p-5 sm:p-6";
  const muted = isDark ? "text-zinc-400" : "text-stone-500";
  const mutedSm = isDark ? "text-zinc-500" : "text-stone-400";
  const row = isDark ? "flex items-start justify-between gap-4 border-b border-white/8 py-4 text-sm" : "flex items-start justify-between gap-4 border-b border-stone-200 py-4 text-sm";
  const btn = isDark ? "rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-black transition hover:bg-zinc-200" : "rounded-xl bg-stone-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-stone-800";
  const btnOutline = isDark ? "rounded-xl border border-white/15 px-5 py-2.5 text-sm font-semibold text-zinc-300 transition hover:border-white/30" : "rounded-xl border border-stone-300 px-5 py-2.5 text-sm font-semibold text-stone-700 transition hover:border-stone-500";

  const statusLabelMap = locale === "fr"
    ? {
        completed: "Complete",
        pending: "En attente",
        refunded: "Rembourse",
        payment_pending: "Paiement en attente",
        pending_seller_confirmation: "Confirmation vendeur",
      }
    : {
        completed: "Completed",
        pending: "Pending",
        refunded: "Refunded",
        payment_pending: "Payment pending",
        pending_seller_confirmation: "Seller confirmation",
      };

  const typeLabelMap = locale === "fr"
    ? {
        music: "Musique",
        ticket: "Billet",
        product: "Produit",
      }
    : {
        music: "Music",
        ticket: "Ticket",
        product: "Product",
      };

  const statusTone = purchase?.status === "payment_pending"
    ? (isDark ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-400" : "border-emerald-300 bg-emerald-50 text-emerald-700")
    : purchase?.status === "pending_seller_confirmation"
      ? (isDark ? "border-amber-500/25 bg-amber-500/10 text-amber-400" : "border-amber-300 bg-amber-50 text-amber-700")
      : purchase?.status === "refunded"
        ? (isDark ? "border-rose-500/25 bg-rose-500/10 text-rose-400" : "border-rose-300 bg-rose-50 text-rose-700")
        : (isDark ? "border-white/15 bg-white/8 text-zinc-300" : "border-stone-300 bg-stone-100 text-stone-700");

  const content = purchase ? (
      <div className="mx-auto max-w-4xl px-0 py-0 sm:px-4 sm:py-6">
        <BackLink href={buildCurrencyUrl("/dashboard/purchases", currency)} label={copy.back} isDark={isDark} className="mb-6" />

        <div className={`${card} mb-5`}>
          <div className="flex flex-col gap-5 sm:flex-row sm:flex-wrap sm:items-start">
            <ImageWithFallback src={purchase.image} alt={purchase.title} width={96} height={96} className="h-24 w-24 rounded-[1.5rem] object-cover" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-3">
                <span className={`rounded-full border px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] ${statusTone}`}>
                  {statusLabelMap[purchase.status]}
                </span>
                <span className={isDark ? "text-xs uppercase tracking-[0.18em] text-zinc-500" : "text-xs uppercase tracking-[0.18em] text-stone-400"}>
                  {typeLabelMap[purchase.type]}
                </span>
              </div>
              <h1 className="mt-3 text-2xl font-black tracking-tight md:text-3xl">{purchase.title}</h1>
              <p className={`mt-2 text-sm ${muted}`}>{purchase.artist}</p>
              <p className={`mt-4 text-xs uppercase tracking-[0.18em] ${mutedSm}`}>{copy.ref}</p>
              <p className="mt-1 break-all font-mono text-xs font-semibold md:text-sm">{purchase.order_reference ?? purchase.id}</p>
            </div>
            <div className="sm:ml-auto sm:text-right">
              <p className={`text-xs uppercase tracking-[0.18em] ${mutedSm}`}>{copy.amount}</p>
              <p className="mt-2 text-3xl font-black">{purchase.amount_label || formatMoney(purchase.amount, purchase.currency, locale === "fr" ? "fr-FR" : "en-US")}</p>
            </div>
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className={card}>
            <p className={`text-xs uppercase tracking-[0.18em] ${mutedSm}`}>{copy.summary}</p>
            <div className={row}>
              <span className={muted}>{copy.date}</span>
              <span className="text-right font-semibold">{purchase.date ? new Date(purchase.date).toLocaleDateString(locale === "fr" ? "fr-FR" : "en-US", { month: "short", day: "numeric", year: "numeric" }) : ""}</span>
            </div>
            <div className={row}>
              <span className={muted}>{copy.type}</span>
              <span className="text-right font-semibold">{typeLabelMap[purchase.type]}</span>
            </div>
            <div className={row}>
              <span className={muted}>{copy.status}</span>
              <span className="text-right font-semibold">{statusLabelMap[purchase.status]}</span>
            </div>
            <div className={row}>
              <span className={muted}>{copy.artist}</span>
              <span className="text-right font-semibold">{purchase.artist}</span>
            </div>
          </div>

          <div className={card}>
            <p className={`text-xs uppercase tracking-[0.18em] ${mutedSm}`}>{copy.actions}</p>
            <div className="mt-5 flex flex-col gap-3">

              {/* Pay now */}
              {purchase.status === "payment_pending" && (
                <button onClick={handlePayNow} className={btn}>{copy.payNow}</button>
              )}

              {/* Download (music) */}
              {purchase.type === "music" && purchase.download_url && (
                <button onClick={() => window.open(purchase.download_url, "_blank")} className={btn}>
                  {copy.download}
                </button>
              )}

              {/* Download invoice */}
              <button
                onClick={() => void handleDownloadInvoice()}
                disabled={invoiceLoading}
                className={`${btnOutline} disabled:opacity-50`}
              >
                {invoiceLoading ? (locale === "fr" ? "Téléchargement…" : "Downloading…") : copy.invoice}
              </button>

              {/* Contact seller */}
              <button
                onClick={() => router.push(`/conversations/new`)}
                className={btnOutline}
              >
                {copy.contact}
              </button>

              {/* Waiting for seller */}
              {purchase.status === "pending_seller_confirmation" && (
                <div className={`rounded-xl border px-5 py-3 text-sm font-semibold ${isDark ? "border-amber-500/30 text-amber-400" : "border-amber-300 text-amber-700"}`}>
                  {copy.waitingSeller}
                </div>
              )}

              {/* Request refund */}
              {purchase.status === "completed" && !refundDone && (
                <button
                  onClick={() => void handleRefund()}
                  disabled={refundLoading}
                  className={`rounded-xl border px-5 py-3 text-sm font-semibold transition disabled:opacity-50 ${isDark ? "border-red-500/30 text-red-400 hover:bg-red-500/10" : "border-red-300 text-red-600 hover:bg-red-100"}`}
                >
                  {refundLoading ? (locale === "fr" ? "Envoi…" : "Submitting…") : copy.refund}
                </button>
              )}
              {refundDone && (
                <div className={`rounded-xl border px-5 py-3 text-sm font-semibold ${isDark ? "border-emerald-500/30 text-emerald-400" : "border-emerald-300 text-emerald-700"}`}>
                  {copy.refundDone}
                </div>
              )}
              {refundError && (
                <p className="px-1 text-xs text-red-400">{refundError}</p>
              )}
            </div>
          </div>
        </div>
      </div>
  ) : (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <div className={card}>
          <p className={`text-sm ${muted}`}>{isLoading ? copy.loading : (errorMessage || copy.failed)}</p>
        </div>
      </div>
  );

  if (embedded) {
    return <div className={bg}>{content}</div>;
  }

  return (
    <div className={`min-h-screen ${bg}`}>
      <NavbarSection />
      {content}
      <FooterSection />
    </div>
  );
}
