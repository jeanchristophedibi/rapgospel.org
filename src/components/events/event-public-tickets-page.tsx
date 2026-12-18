"use client";

import { useEffect, useMemo, useState, type MouseEvent } from "react";
import Link from "next/link";
import { saveCheckoutDraft } from "@/lib/checkout-draft";
import { FooterSection } from "@/components/sections/footer-section";
import { NavbarSection } from "@/components/sections/navbar-section";
import { ImageWithFallback } from "@/components/ui/image-with-fallback";
import { usePreferences } from "@/components/ui/preferences-provider";
import { getPublicEventsApiBaseUrl, mapEventDetail, type EventDetailItem } from "@/lib/api/events";
import { getPublicCheckoutApiBaseUrl } from "@/lib/api/checkout";
import { getBackendAuthToken } from "@/lib/auth-token";
import { buildCurrencyUrl, formatMoney } from "@/lib/currency";
import { listenerFetch } from "@/lib/api-base-url";

type TicketItem = {
  id: string;
  name: string;
  price: number | null;
  quantity: number | null;
  currency: string;
};

type TicketPayload = {
  ticketMode: string | null;
  currency: string;
  tickets: TicketItem[];
};

function ChevronLeftIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </svg>
  );
}

function MapPinIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

function parsePriceLabel(value: string | undefined) {
  if (!value) {
    return { price: null, currency: "USD" };
  }

  const match = value.match(/([A-Z]{3})?\s*([0-9]+(?:[.,][0-9]+)?)/i);
  if (!match) {
    return { price: null, currency: "USD" };
  }

  return {
    currency: match[1]?.toUpperCase() ?? "USD",
    price: Number(match[2].replace(",", ".")),
  };
}

function normalizeTickets(payload: Record<string, unknown>, event: EventDetailItem | null): TicketPayload {
  const root = (typeof payload === "object" && payload !== null ? payload : {}) as Record<string, unknown>;
  const nested = typeof root.event_tickets === "object" && root.event_tickets !== null
    ? (root.event_tickets as Record<string, unknown>)
    : typeof root.data === "object" && root.data !== null && !Array.isArray(root.data)
      ? (root.data as Record<string, unknown>)
      : root;
  const list = Array.isArray(nested.tickets)
    ? (nested.tickets as unknown[])
    : Array.isArray(root.tickets)
      ? (root.tickets as unknown[])
      : Array.isArray(root.data)
        ? (root.data as unknown[])
        : [];
  const ticketMode = typeof nested.ticket_mode === "string"
    ? String(nested.ticket_mode)
    : null;

  if (list.length > 0) {
    const currency = typeof nested.currency === "string"
      ? String(nested.currency)
      : "USD";

    return {
      ticketMode,
      currency,
      tickets: list.map((entry, index) => {
      const item = (typeof entry === "object" && entry !== null ? entry : {}) as Record<string, unknown>;
      return {
        id: typeof item.id === "string" && item.id ? item.id : `${index + 1}`,
        name: typeof item.name === "string" && item.name ? item.name : `Ticket ${index + 1}`,
        price: typeof item.price === "number" ? item.price : (typeof item.price === "string" ? Number(item.price) : null),
        quantity: typeof item.quantity === "number" ? item.quantity : (typeof item.capacity === "number" ? item.capacity : null),
        currency,
      };
      }),
    };
  }

  if (event) {
    const parsed = parsePriceLabel(event.access.price_label);
    return {
      ticketMode: event.online ? "live" : event.access.mode,
      currency: parsed.currency,
      tickets: [
        {
          id: event.slug,
          name: event.online ? "Live access" : "General admission",
          price: parsed.price,
          quantity: null,
          currency: parsed.currency,
        },
      ],
    };
  }

  return {
    ticketMode: null,
    currency: "USD",
    tickets: [],
  };
}

export function EventPublicTicketsPage({ slug }: { slug: string }) {
  const { locale, theme, currency } = usePreferences();
  const isDark = theme === "dark";
  const apiBaseUrl = getPublicEventsApiBaseUrl();
  const [event, setEvent] = useState<EventDetailItem | null>(null);
  const [tickets, setTickets] = useState<TicketItem[]>([]);
  const [ticketMode, setTicketMode] = useState<string | null>(null);
  const [ticketSelections, setTicketSelections] = useState<Record<string, number>>({});
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState(Boolean(apiBaseUrl));

  const copy = locale === "fr"
    ? {
        back: "Retour a l'événement",
        title: "Billets",
        subtitle: "Choisissez votre accès et preparez votre reservation.",
        loading: "Chargement des billets...",
        failed: "Impossible de charger cette billetterie.",
        date: "Date",
        venue: "Lieu",
        about: "A propos de l'événement",
        accessType: "Type d'accès",
        ticketMode: "Mode billetterie",
        availableTickets: "Billets disponibles",
        quantity: "Quantite",
        selectedTickets: "Billets selectionnes",
        total: "Total",
        continue: "Continuer",
        selectFirst: "Selectionnez au moins un billet",
        unavailable: "Aucune grille de billets disponible pour le moment.",
        helper: "Le paiement billet n'est pas encore branche sur cette route. Cette page vous laisse déjà choisir votre accès.",
        free: "Gratuit",
        remaining: "places",
        unlimited: "Disponibilite ouverte",
      }
    : {
        back: "Back to event",
        title: "Tickets",
        subtitle: "Choose your access and prepare your reservation.",
        loading: "Loading tickets...",
        failed: "Unable to load this ticket page.",
        date: "Date",
        venue: "Venue",
        about: "About this event",
        accessType: "Access type",
        ticketMode: "Ticket mode",
        availableTickets: "Available tickets",
        quantity: "Quantity",
        selectedTickets: "Selected tickets",
        total: "Total",
        continue: "Continue",
        selectFirst: "Select at least one ticket",
        unavailable: "No ticket setup is available yet.",
        helper: "Ticket payment is not wired on this route yet. This page already lets you choose your access.",
        free: "Free",
        remaining: "spots",
        unlimited: "Open availability",
      };

  useEffect(() => {
    if (!apiBaseUrl) {
      setEvent(null);
      setTickets([]);
      setTicketMode(null);
      setTicketSelections({});
      setErrorMessage(copy.failed);
      setIsLoading(false);
      return;
    }

    const controller = new AbortController();
    setIsLoading(true);
    setErrorMessage(null);

    Promise.all([
      listenerFetch(buildCurrencyUrl(`${apiBaseUrl}/events/${slug}`, currency), {
        headers: { Accept: "application/json" },
        signal: controller.signal,
      }),
      listenerFetch(buildCurrencyUrl(`${apiBaseUrl}/events/${slug}/tickets`, currency), {
        headers: { Accept: "application/json" },
        signal: controller.signal,
      }).catch(() => null),
    ])
      .then(async ([eventResponse, ticketsResponse]) => {
        if (!eventResponse.ok) {
          throw new Error(eventResponse.status === 404 ? "Event not found." : `Unable to load event (${eventResponse.status}).`);
        }

        const eventPayload = (await eventResponse.json()) as Record<string, unknown>;
        const nextEvent = mapEventDetail(eventPayload);
        setEvent(nextEvent);

        const ticketsPayload = ticketsResponse && "ok" in ticketsResponse && ticketsResponse.ok
          ? (await ticketsResponse.json()) as Record<string, unknown>
          : {};
        const normalized = normalizeTickets(ticketsPayload, nextEvent);
        setTicketMode(normalized.ticketMode);
        setTickets(normalized.tickets);
        setTicketSelections(
          normalized.tickets.reduce<Record<string, number>>((accumulator, ticket) => {
            accumulator[ticket.id] = 0;
            return accumulator;
          }, {}),
        );
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }

        setEvent(null);
        setTickets([]);
        setTicketMode(null);
        setTicketSelections({});
        setErrorMessage(error instanceof Error ? error.message : copy.failed);
      })
      .finally(() => setIsLoading(false));

    return () => controller.abort();
  }, [apiBaseUrl, copy.failed, currency, slug]);

  const selectedTickets = useMemo(
    () => tickets.filter((ticket) => (ticketSelections[ticket.id] ?? 0) > 0),
    [ticketSelections, tickets],
  );
  const totalSelectedQuantity = useMemo(
    () => selectedTickets.reduce((sum, ticket) => sum + (ticketSelections[ticket.id] ?? 0), 0),
    [selectedTickets, ticketSelections],
  );
  const totalAmount = useMemo(
    () => selectedTickets.reduce((sum, ticket) => sum + ((ticket.price ?? 0) * (ticketSelections[ticket.id] ?? 0)), 0),
    [selectedTickets, ticketSelections],
  );

  const dateLocale = locale === "fr" ? "fr-FR" : "en-US";
  const formatDate = (value: string) => new Date(value).toLocaleDateString(dateLocale, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const swallowInteraction = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
  };

  const handleContinue = (e: MouseEvent<HTMLButtonElement>) => {
    swallowInteraction(e);
    if (totalSelectedQuantity === 0 || checkoutLoading) return;

    const checkoutApiBaseUrl = getPublicCheckoutApiBaseUrl();
    const token = getBackendAuthToken();

    const draftItems = selectedTickets.map((t) => ({
      id: t.id,
      label: t.name,
      sublabel: event?.title ?? slug,
      qty: ticketSelections[t.id] ?? 0,
      price: t.price ?? 0,
      currency: t.currency,
    }));

    if (!checkoutApiBaseUrl || !token) {
      // No checkout API configured — save draft and navigate directly in frontend-only mode
      saveCheckoutDraft({ from: "tickets", items: draftItems });
      window.location.assign("/checkout/payment");
      return;
    }

    setCheckoutLoading(true);
    setCheckoutError(null);

    const headers = {
      "Accept": "application/json",
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
    };

    // Step 1: add each selected ticket to the cart
    const cartPromises = selectedTickets.map((t) =>
      listenerFetch(buildCurrencyUrl(`${checkoutApiBaseUrl}/cart/items`, currency), {
        method: "POST",
        headers,
        body: JSON.stringify({ ticket_id: t.id, qty: ticketSelections[t.id] ?? 0 }),
      }).then(async (res) => {
        if (!res.ok) {
          const p = await res.json().catch(() => ({})) as Record<string, unknown>;
          throw new Error(typeof p.message === "string" ? p.message : `Cart error (${res.status}).`);
        }
      })
    );

    Promise.all(cartPromises)
      .then(() =>
        // Step 2: create the checkout order
        listenerFetch(buildCurrencyUrl(`${checkoutApiBaseUrl}/checkout`, currency), {
          method: "POST",
          headers,
          body: JSON.stringify({ payment_method: "card" }),
        })
      )
      .then(async (res) => {
        const payload = await res.json().catch(() => ({})) as Record<string, unknown>;
        if (!res.ok) {
          const msg = typeof payload.message === "string" ? payload.message : null;
          throw new Error(msg ?? `Checkout failed (${res.status}).`);
        }
        const orderId = typeof payload.order_id === "string" ? payload.order_id : undefined;
        saveCheckoutDraft({ from: "tickets", orderId, items: draftItems });
        const dest = orderId ? `/checkout/payment?order_id=${encodeURIComponent(orderId)}` : "/checkout/payment";
        window.location.assign(dest);
      })
      .catch((err: unknown) => {
        setCheckoutError(err instanceof Error ? err.message : (locale === "fr" ? "Erreur lors de la création de la commande." : "Could not create order."));
        setCheckoutLoading(false);
      });
  };

  const updateTicketQuantity = (ticketId: string, nextQuantity: number) => {
    setTicketSelections((current) => ({
      ...current,
      [ticketId]: Math.max(0, nextQuantity),
    }));
  };

  const card = isDark
    ? "rounded-[1.75rem] border border-white/10 bg-zinc-950/85 p-6 md:p-8"
    : "rounded-[1.75rem] border border-stone-200 bg-white p-6 md:p-8";
  const innerCard = isDark
    ? "rounded-[1.25rem] border border-white/10 bg-black/35 p-4"
    : "rounded-[1.25rem] border border-stone-200 bg-stone-50 p-4";
  const subLabel = isDark ? "text-xs uppercase tracking-[0.18em] text-zinc-500" : "text-xs uppercase tracking-[0.18em] text-stone-400";
  const muted = isDark ? "text-zinc-400" : "text-stone-500";

  if (!event) {
    return (
      <main className={isDark ? "min-h-screen bg-black pb-24 text-white" : "min-h-screen bg-stone-100 pb-24 text-stone-950"}>
        <NavbarSection />
        <section className="px-4 py-10 sm:px-8">
          <div className="mx-auto max-w-4xl">
            <div className={card}>
              <p className="text-sm">
                {apiBaseUrl
                  ? (isLoading ? copy.loading : (errorMessage ?? copy.failed))
                  : "Missing NEXT_PUBLIC_RAPGOSPEL_API_URL configuration."}
              </p>
            </div>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className={isDark ? "min-h-screen bg-black pb-24 text-white" : "min-h-screen bg-stone-100 pb-24 text-stone-950"}>
      <NavbarSection />

      <section className="px-4 py-10 sm:px-8">
        <div className="mx-auto max-w-6xl">
          <Link href={buildCurrencyUrl(`/events/${slug}`, currency)} className={isDark ? "inline-flex items-center gap-1.5 text-sm text-zinc-400 transition hover:text-white" : "inline-flex items-center gap-1.5 text-sm text-stone-600 transition hover:text-stone-950"}>
            <ChevronLeftIcon />
            {copy.back}
          </Link>

          <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_24rem]">
            <div className="space-y-5">
              <div className="overflow-hidden rounded-[2rem]">
                <ImageWithFallback src={event.cover_url.large} alt={event.title} width={1400} height={900} className="aspect-[16/10] w-full object-cover" />
              </div>

              <div className={card}>
                <p className={subLabel}>{copy.title}</p>
                <h1 className="mt-2 text-3xl font-black tracking-tight">{event.title}</h1>
                <p className={`mt-2 max-w-2xl text-sm leading-7 ${muted}`}>{copy.subtitle}</p>

                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  <div className={innerCard}>
                    <p className={subLabel}>{copy.date}</p>
                    <p className="mt-2 flex items-start gap-2 text-sm font-semibold">
                      <CalendarIcon />
                      <span>{formatDate(event.event_start)}</span>
                    </p>
                  </div>
                  <div className={innerCard}>
                    <p className={subLabel}>{copy.venue}</p>
                    <p className="mt-2 flex items-start gap-2 text-sm font-semibold">
                      <MapPinIcon />
                      <span>{event.online ? "Online" : [event.venue, event.city].filter(Boolean).join(", ") || "TBA"}</span>
                    </p>
                  </div>
                </div>

                {ticketMode ? (
                  <div className={`${innerCard} mt-4`}>
                    <p className={subLabel}>{copy.ticketMode}</p>
                    <p className="mt-2 text-sm font-semibold uppercase">{ticketMode}</p>
                  </div>
                ) : null}

                <div className={`${innerCard} mt-4`}>
                  <p className={subLabel}>{copy.about}</p>
                  <p className={`mt-3 text-sm leading-7 ${muted}`}>{event.description}</p>
                </div>
              </div>

            </div>

            <aside className="space-y-5 lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem-5rem)] lg:overflow-y-auto lg:pb-4 lg:pr-1">
              <div className={card}>
                <p className={subLabel}>{copy.availableTickets}</p>
                <div className="mt-4 space-y-3">
                  {tickets.map((ticket) => {
                    const selectedQuantity = ticketSelections[ticket.id] ?? 0;
                    return (
                      <div key={ticket.id} className={innerCard}>
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-sm font-semibold">{ticket.name}</p>
                            <p className={`mt-1 text-xs ${muted}`}>
                              {ticket.quantity !== null ? `${ticket.quantity} ${copy.remaining}` : copy.unlimited}
                            </p>
                          </div>
                          <p className="text-sm font-bold">
                            {ticket.price === null ? copy.free : formatMoney(ticket.price, ticket.currency, locale === "fr" ? "fr-FR" : "en-US")}
                          </p>
                        </div>
                        <div className="mt-3 flex items-center gap-2">
                          <button
                            type="button"
                            onMouseDown={swallowInteraction}
                            onClick={(event) => {
                              swallowInteraction(event);
                              updateTicketQuantity(ticket.id, selectedQuantity - 1);
                            }}
                            className={isDark ? "h-8 w-8 rounded-full border border-white/10 bg-white/5 text-base font-bold" : "h-8 w-8 rounded-full border border-stone-300 bg-white text-base font-bold"}
                          >
                            -
                          </button>
                          <div className={isDark ? "min-w-10 rounded-lg border border-white/10 bg-black/35 px-3 py-1 text-center text-sm font-bold" : "min-w-10 rounded-lg border border-stone-300 bg-white px-3 py-1 text-center text-sm font-bold"}>
                            {selectedQuantity}
                          </div>
                          <button
                            type="button"
                            onMouseDown={swallowInteraction}
                            onClick={(event) => {
                              swallowInteraction(event);
                              updateTicketQuantity(ticket.id, selectedQuantity + 1);
                            }}
                            className={isDark ? "h-8 w-8 rounded-full border border-white/10 bg-white/5 text-base font-bold" : "h-8 w-8 rounded-full border border-stone-300 bg-white text-base font-bold"}
                          >
                            +
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className={`${innerCard} mt-5`}>
                  <p className={subLabel}>{copy.selectedTickets}</p>
                  {selectedTickets.length > 0 ? (
                    <div className="mt-3 space-y-3">
                      {selectedTickets.map((ticket) => (
                        <div key={ticket.id} className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-sm font-semibold">{ticket.name}</p>
                            <p className={`mt-1 text-xs ${muted}`}>{ticketSelections[ticket.id]} x {ticket.price === null ? copy.free : formatMoney(ticket.price, ticket.currency, locale === "fr" ? "fr-FR" : "en-US")}</p>
                          </div>
                          <p className="text-sm font-bold">
                            {ticket.price === null ? copy.free : formatMoney(ticket.price * (ticketSelections[ticket.id] ?? 0), ticket.currency, locale === "fr" ? "fr-FR" : "en-US")}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className={`mt-3 text-sm ${muted}`}>0</p>
                  )}
                </div>

                <div className={`${innerCard} mt-5`}>
                  <p className={subLabel}>{copy.total}</p>
                  <p className="mt-2 text-2xl font-black">
                    {totalAmount > 0
                      ? formatMoney(totalAmount, selectedTickets[0]?.currency ?? tickets[0]?.currency ?? currency, locale === "fr" ? "fr-FR" : "en-US")
                      : "0"}
                  </p>
                  <p className={`mt-1 text-xs ${muted}`}>{totalSelectedQuantity} {copy.quantity.toLowerCase()}</p>
                </div>

                <div className="mt-6">
                  {checkoutError && (
                    <p className="mb-3 rounded-xl border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs text-red-400">{checkoutError}</p>
                  )}
                  <button
                    type="button"
                    onClick={handleContinue}
                    disabled={totalSelectedQuantity === 0 || checkoutLoading}
                    className={isDark
                      ? "flex w-full items-center justify-center gap-2 rounded-2xl bg-white px-5 py-3.5 text-sm font-semibold text-black transition hover:-translate-y-0.5 hover:bg-zinc-200 disabled:translate-y-0 disabled:cursor-not-allowed disabled:bg-zinc-800 disabled:text-zinc-500"
                      : "flex w-full items-center justify-center gap-2 rounded-2xl bg-stone-950 px-5 py-3.5 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-stone-800 disabled:translate-y-0 disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-stone-500"}
                  >
                    {checkoutLoading ? (
                      <>
                        <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                          <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" strokeLinecap="round" />
                        </svg>
                        {locale === "fr" ? "Création de la commande…" : "Creating order…"}
                      </>
                    ) : totalSelectedQuantity === 0 ? copy.selectFirst : `${copy.continue} · ${totalSelectedQuantity}`}
                  </button>
                </div>

              </div>
            </aside>
          </div>
        </div>
      </section>

      <FooterSection />
    </main>
  );
}
