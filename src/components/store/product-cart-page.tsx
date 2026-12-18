"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { saveCheckoutDraft } from "@/lib/checkout-draft";
import { FooterSection } from "@/components/sections/footer-section";
import { NavbarSection } from "@/components/sections/navbar-section";
import { BackLink } from "@/components/ui/back-link";
import { ImageWithFallback } from "@/components/ui/image-with-fallback";
import { usePreferences } from "@/components/ui/preferences-provider";
import { getBackendAuthToken } from "@/lib/auth-token";
import { getPublicCartApiBaseUrl, mapCartPayload, type CartItem } from "@/lib/api/cart";
import {
  getPublicCheckoutApiBaseUrl,
  type CheckoutCreationResponse,
  type CheckoutShippingAddress,
  type CheckoutStatus,
  type CheckoutStatusResponse,
} from "@/lib/api/checkout";
import { buildCurrencyUrl, formatMoney } from "@/lib/currency";
import { listenerFetch } from "@/lib/api-base-url";

type CartState = {
  items: CartItem[];
  subtotal: number;
  subtotal_label: string;
  currency: string;
  profile_defaults: {
    name: string;
    address: string;
    country: string;
    city: string;
  };
};

function asSafeString(value: unknown) {
  return typeof value === "string" ? value : "";
}

export function ProductCartPage({
  embedded = false,
  defaultFullName = "",
  defaultAddress = "",
  defaultCity = "",
  defaultCountry = "",
}: {
  embedded?: boolean;
  defaultFullName?: string;
  defaultAddress?: string;
  defaultCity?: string;
  defaultCountry?: string;
}) {
  const router = useRouter();
  const { theme, locale, currency } = usePreferences();
  const isDark = theme === "dark";
  const [cart, setCart] = useState<CartState>({
    items: [],
    subtotal: 0,
    subtotal_label: "",
    currency: "USD",
    profile_defaults: { name: "", address: "", country: "", city: "" },
  });
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [pendingItemId, setPendingItemId] = useState<string | number | null>(null);
  const [shippingAddress, setShippingAddress] = useState<CheckoutShippingAddress>({
    name: defaultFullName,
    line1: defaultAddress,
    city: defaultCity,
    country: defaultCountry,
  });
  const [checkoutOrderId, setCheckoutOrderId] = useState<string | null>(null);
  const [checkoutStatus, setCheckoutStatus] = useState<CheckoutStatus | null>(null);
  const [sellerConfirmationStatus, setSellerConfirmationStatus] = useState<CheckoutStatusResponse["seller_confirmation_status"] | null>(null);
  const [paymentStatus, setPaymentStatus] = useState<CheckoutStatusResponse["payment_status"] | null>(null);
  const [checkoutMessage, setCheckoutMessage] = useState<string | null>(null);
  const [isSubmittingCheckout, setIsSubmittingCheckout] = useState(false);
  const [isPayingOrder, setIsPayingOrder] = useState(false);

  const copy = locale === "fr"
    ? {
        title: "Panier",
        backDashboard: "Tableau de bord",
        empty: "Votre panier est vide.",
        backStore: "Retour à la boutique",
        remove: "Supprimer",
        subtotal: "Sous-total",
        shipping: "Livraison",
        shippingVal: "Calculee a l'étape suivante",
        total: "Total",
        checkout: "Passer la commande",
        paymentMethod: "Paiement",
        cardPayment: "Carte",
        shippingAddress: "Adresse de livraison",
        fullName: "Nom complet",
        addressLine: "Adresse",
        city: "Ville",
        country: "Pays",
        startCheckout: "Créer la commande",
        payNow: "Payer maintenant",
        orderRef: "Commande",
        sellerWaiting: "En attente de la confirmation vendeur",
        paymentPending: "Commande prête pour le paiement",
        checkoutCompleted: "Commande completee",
        checkoutCreated: "Commande créée",
        invalidCheckout: "Veuillez renseigner l'adresse de livraison.",
        continueShopping: "Continuer mes achats",
        items: "article(s)",
        loading: "Chargement du panier...",
        authRequired: "Vous devez être connecte pour acceder au panier.",
      }
    : {
        title: "Cart",
        backDashboard: "Dashboard",
        empty: "Your cart is empty.",
        backStore: "Back to store",
        remove: "Remove",
        subtotal: "Subtotal",
        shipping: "Shipping",
        shippingVal: "Calculated at next step",
        total: "Total",
        checkout: "Checkout",
        paymentMethod: "Payment",
        cardPayment: "Card",
        shippingAddress: "Shipping address",
        fullName: "Full name",
        addressLine: "Address",
        city: "City",
        country: "Country",
        startCheckout: "Create order",
        payNow: "Pay now",
        orderRef: "Order",
        sellerWaiting: "Waiting for seller confirmation",
        paymentPending: "Order ready for payment",
        checkoutCompleted: "Order completed",
        checkoutCreated: "Order created",
        invalidCheckout: "Please complete the shipping address.",
        continueShopping: "Continue shopping",
        items: "item(s)",
        loading: "Loading cart...",
        authRequired: "You need to be signed in to access the cart.",
      };

  const bg = isDark ? "bg-zinc-950 text-white" : "bg-stone-50 text-stone-950";
  const card = isDark ? "rounded-[1.75rem] border border-white/10 bg-zinc-950/85 p-5 sm:p-6" : "rounded-[1.75rem] border border-stone-200 bg-white p-5 sm:p-6";
  const muted = isDark ? "text-zinc-400" : "text-stone-500";
  const mutedSm = isDark ? "text-zinc-500" : "text-stone-400";
  const divider = isDark ? "border-white/8" : "border-stone-200";
  const btn = isDark ? "flex w-full items-center justify-center rounded-xl bg-white px-5 py-3 text-sm font-semibold text-black transition hover:bg-zinc-200" : "flex w-full items-center justify-center rounded-xl bg-stone-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-stone-800";
  const input = isDark ? "mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none transition focus:border-white/30" : "mt-2 w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-950 outline-none transition focus:border-stone-400";

  const canCheckout = useMemo(() => {
    return asSafeString(shippingAddress.name).trim()
      && asSafeString(shippingAddress.line1).trim()
      && asSafeString(shippingAddress.city).trim()
      && asSafeString(shippingAddress.country).trim();
  }, [shippingAddress]);

  useEffect(() => {
    if (!defaultFullName.trim() && !defaultAddress.trim() && !defaultCity.trim() && !defaultCountry.trim()) {
      return;
    }

    setShippingAddress((current) => ({
      ...current,
      name: asSafeString(current.name).trim() ? asSafeString(current.name) : defaultFullName,
      line1: asSafeString(current.line1).trim() ? asSafeString(current.line1) : defaultAddress,
      city: asSafeString(current.city).trim() ? asSafeString(current.city) : defaultCity,
      country: asSafeString(current.country).trim() ? asSafeString(current.country) : defaultCountry,
    }));
  }, [defaultAddress, defaultCity, defaultCountry, defaultFullName]);

  useEffect(() => {
    const apiBaseUrl = getPublicCartApiBaseUrl();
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

    listenerFetch(buildCurrencyUrl(`${apiBaseUrl}/cart`, currency), {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(response.status === 401 ? copy.authRequired : `Unable to load cart (${response.status}).`);
        }

        return response.json() as Promise<Record<string, unknown>>;
      })
      .then((payload) => {
        const nextCart = mapCartPayload(payload);
        setCart(nextCart);
        window.dispatchEvent(new Event("rg-cart-changed"));
        setShippingAddress((current) => ({
          name: asSafeString(current.name).trim() ? asSafeString(current.name) : (nextCart.profile_defaults.name || defaultFullName),
          line1: asSafeString(current.line1).trim() ? asSafeString(current.line1) : (nextCart.profile_defaults.address || defaultAddress),
          city: asSafeString(current.city).trim() ? asSafeString(current.city) : (nextCart.profile_defaults.city || defaultCity),
          country: asSafeString(current.country).trim() ? asSafeString(current.country) : (nextCart.profile_defaults.country || defaultCountry),
        }));
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }

        setCart({
          items: [],
          subtotal: 0,
          subtotal_label: "",
          currency: "USD",
          profile_defaults: { name: "", address: "", country: "", city: "" },
        });
        setErrorMessage(error instanceof Error ? error.message : "Unable to reach cart endpoint.");
      })
      .finally(() => {
        setIsLoading(false);
      });

    return () => controller.abort();
  }, [copy.authRequired, currency, defaultAddress, defaultCity, defaultCountry, defaultFullName]);

  useEffect(() => {
    if (!checkoutOrderId || !checkoutStatus || checkoutStatus !== "pending_seller_confirmation") {
      return;
    }

    const apiBaseUrl = getPublicCheckoutApiBaseUrl();
    const token = getBackendAuthToken();

    if (!apiBaseUrl || !token) {
      return;
    }

    const interval = window.setInterval(async () => {
      try {
        const response = await listenerFetch(buildCurrencyUrl(`${apiBaseUrl}/checkout/${checkoutOrderId}/status`, currency), {
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        });

        const payload = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(payload?.message ?? "Unable to refresh order status.");
        }

        const statusPayload = payload as CheckoutStatusResponse;
        setCheckoutStatus(statusPayload.status);
        setSellerConfirmationStatus(statusPayload.seller_confirmation_status);
        setPaymentStatus(statusPayload.payment_status);

        if (statusPayload.status === "completed") {
          window.clearInterval(interval);
          router.push(`/checkout/success?order_id=${encodeURIComponent(checkoutOrderId)}`);
        }
      } catch {
        // Keep current state and try again on next tick.
      }
    }, 6000);

    return () => window.clearInterval(interval);
  }, [checkoutOrderId, checkoutStatus, currency, router]);

  async function updateQty(id: string | number, qty: number) {
    const apiBaseUrl = getPublicCartApiBaseUrl();
    const token = getBackendAuthToken();

    if (!apiBaseUrl || !token) {
      setErrorMessage(copy.authRequired);
      return;
    }

    setPendingItemId(id);

    try {
      const response = await listenerFetch(buildCurrencyUrl(`${apiBaseUrl}/cart/items/${id}`, currency), {
        method: "PUT",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ qty }),
      });

      if (!response.ok) {
        throw new Error(`Unable to update cart item (${response.status}).`);
      }

      setCart((current) => {
        const items = current.items.map((item) => item.id === id ? { ...item, qty } : item);
        return {
          ...current,
          items,
          subtotal: items.reduce((sum, item) => sum + item.price * item.qty, 0),
          subtotal_label: "",
        };
      });
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to update cart item.");
    } finally {
      setPendingItemId(null);
    }
  }

  async function removeItem(id: string | number) {
    const apiBaseUrl = getPublicCartApiBaseUrl();
    const token = getBackendAuthToken();

    if (!apiBaseUrl || !token) {
      setErrorMessage(copy.authRequired);
      return;
    }

    setPendingItemId(id);

    try {
      const response = await listenerFetch(buildCurrencyUrl(`${apiBaseUrl}/cart/items/${id}`, currency), {
        method: "DELETE",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error(`Unable to remove cart item (${response.status}).`);
      }

      setCart((current) => {
        const items = current.items.filter((item) => item.id !== id);
        return {
          ...current,
          items,
          subtotal: items.reduce((sum, item) => sum + item.price * item.qty, 0),
          subtotal_label: "",
        };
      });
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to remove cart item.");
    } finally {
      setPendingItemId(null);
    }
  }

  async function startCheckout() {
    const apiBaseUrl = getPublicCheckoutApiBaseUrl();
    const token = getBackendAuthToken();

    if (!apiBaseUrl || !token) {
      setErrorMessage(copy.authRequired);
      return;
    }

    if (!canCheckout) {
      setErrorMessage(copy.invalidCheckout);
      return;
    }

    try {
      setIsSubmittingCheckout(true);
      setErrorMessage(null);
      setCheckoutMessage(null);

      const response = await listenerFetch(buildCurrencyUrl(`${apiBaseUrl}/checkout`, currency), {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          payment_method: "card",
          shipping_address: shippingAddress,
        }),
      });

      const payload = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(payload?.message ?? `Unable to create order (${response.status}).`);
      }

      const order = payload as CheckoutCreationResponse;
      setCheckoutOrderId(order.order_id);
      setCheckoutStatus(order.status);
      setSellerConfirmationStatus(order.status === "pending_seller_confirmation" ? "pending" : "not_required");
      setPaymentStatus(order.status === "completed" ? "paid" : "pending");
      setCheckoutMessage(order.status === "pending_seller_confirmation" ? copy.sellerWaiting : copy.paymentPending);

      if (order.status === "completed") {
        router.push(`/checkout/success?order_id=${encodeURIComponent(order.order_id)}`);
      }
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to create order.");
    } finally {
      setIsSubmittingCheckout(false);
    }
  }

  async function payOrder() {
    const apiBaseUrl = getPublicCheckoutApiBaseUrl();
    const token = getBackendAuthToken();

    if (!apiBaseUrl || !token || !checkoutOrderId) {
      setErrorMessage(copy.authRequired);
      return;
    }

    try {
      setIsPayingOrder(true);
      setErrorMessage(null);

      const response = await listenerFetch(buildCurrencyUrl(`${apiBaseUrl}/orders/${checkoutOrderId}/pay`, currency), {
        method: "POST",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const payload = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(payload?.message ?? `Unable to pay order (${response.status}).`);
      }

      setCheckoutStatus("completed");
      setPaymentStatus("paid");
      setCheckoutMessage(copy.checkoutCompleted);
      router.push(`/checkout/success?order_id=${encodeURIComponent(checkoutOrderId)}`);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to complete payment.");
      router.push("/checkout/failure");
    } finally {
      setIsPayingOrder(false);
    }
  }

  const content = (
      <div className={embedded ? "px-0 py-0" : "mx-auto max-w-5xl px-0 py-0 sm:px-4 sm:py-6"}>
        {embedded ? (
          <div className="mb-6 space-y-6">
            <BackLink href="/dashboard" label={copy.backDashboard} isDark={isDark} />
            <div className={card}>
              <p className={`text-xs uppercase tracking-[0.2em] ${mutedSm}`}>{locale === "fr" ? "Commande" : "Checkout"}</p>
              <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">{copy.title}</h1>
              <p className={`mt-2 text-sm ${muted}`}>{locale === "fr" ? "Finalisez votre commande et vos informations de livraison." : "Complete your order and shipping details."}</p>
            </div>
          </div>
        ) : (
          <h1 className="mb-6 text-3xl font-black tracking-tight">{copy.title}</h1>
        )}

        {errorMessage ? (
          <div className={isDark ? "mb-6 rounded-2xl border border-red-500/20 bg-red-500/10 px-5 py-4 text-sm text-red-200" : "mb-6 rounded-2xl border border-red-300 bg-red-50 px-5 py-4 text-sm text-red-700"}>
            {errorMessage}
          </div>
        ) : null}

        {isLoading ? (
          <div className={`${card} py-16 text-center ${muted}`}>{copy.loading}</div>
        ) : cart.items.length === 0 ? (
          <div className={`${card} flex flex-col items-center gap-4 py-16 text-center`}>
            <p className={`text-lg font-semibold ${muted}`}>{copy.empty}</p>
            <Link href={buildCurrencyUrl("/store", currency)} className={`rounded-xl px-6 py-3 text-sm font-semibold ${isDark ? "bg-white text-black" : "bg-stone-950 text-white"}`}>{copy.backStore}</Link>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
            <div className={`${card} space-y-0`}>
              {cart.items.map((item, index) => (
                <div key={item.id}>
                  {index > 0 ? <div className={`my-4 border-t ${divider}`} /> : null}
                  <div className="flex gap-4">
                    <Link href={buildCurrencyUrl(`/store/${item.product_slug}`, currency)}>
                      <ImageWithFallback src={item.image} alt={item.title} width={80} height={80} className="h-20 w-20 rounded-xl object-cover" />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <Link href={buildCurrencyUrl(`/store/${item.product_slug}`, currency)} className="text-sm font-bold hover:underline">{item.title}</Link>
                      <p className="mt-1 text-sm font-semibold">{item.price_label || formatMoney(item.price, item.currency, locale === "fr" ? "fr-FR" : "en-US")}</p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <div className={`flex items-center rounded-xl border ${isDark ? "border-white/15" : "border-stone-300"}`}>
                        <button type="button" onClick={() => item.qty > 1 ? updateQty(item.id, item.qty - 1) : removeItem(item.id)} disabled={pendingItemId === item.id} className={`px-3 py-1.5 text-sm font-bold ${muted} hover:opacity-70 disabled:opacity-50`}>−</button>
                        <span className="min-w-[1.5rem] text-center text-sm font-semibold">{item.qty}</span>
                        <button type="button" onClick={() => updateQty(item.id, item.qty + 1)} disabled={pendingItemId === item.id} className={`px-3 py-1.5 text-sm font-bold ${muted} hover:opacity-70 disabled:opacity-50`}>+</button>
                      </div>
                      <button type="button" onClick={() => removeItem(item.id)} disabled={pendingItemId === item.id} className={`text-xs ${mutedSm} hover:underline disabled:opacity-50`}>{copy.remove}</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className={`${card} space-y-4 self-start`}>
              <div>
                <p className={`text-xs font-semibold uppercase tracking-[0.15em] ${mutedSm}`}>{copy.paymentMethod}</p>
                <p className="mt-1 text-sm font-semibold">{copy.cardPayment}</p>
              </div>
              <div className={`flex justify-between text-sm ${muted}`}>
                <span>{copy.subtotal} ({cart.items.reduce((sum, item) => sum + item.qty, 0)} {copy.items})</span>
                <span className="font-semibold">{cart.subtotal_label || formatMoney(cart.subtotal, cart.currency, locale === "fr" ? "fr-FR" : "en-US")}</span>
              </div>
              <div className={`flex justify-between text-sm ${muted}`}>
                <span>{copy.shipping}</span>
                <span className="italic">{copy.shippingVal}</span>
              </div>
              <div className={`border-t pt-4 ${divider} flex justify-between`}>
                <span className="font-black">{copy.total}</span>
                <span className="font-black">{cart.subtotal_label || formatMoney(cart.subtotal, cart.currency, locale === "fr" ? "fr-FR" : "en-US")}</span>
              </div>

              <div className={`border-t pt-4 ${divider}`}>
                <p className={`text-xs font-semibold uppercase tracking-[0.15em] ${mutedSm}`}>{copy.shippingAddress}</p>
                <label className="mt-3 block">
                  <span className={`text-xs ${mutedSm}`}>{copy.fullName}</span>
                  <input value={shippingAddress.name} onChange={(event) => setShippingAddress((current) => ({ ...current, name: event.target.value }))} className={input} />
                </label>
                <label className="mt-3 block">
                  <span className={`text-xs ${mutedSm}`}>{copy.addressLine}</span>
                  <input value={shippingAddress.line1} onChange={(event) => setShippingAddress((current) => ({ ...current, line1: event.target.value }))} className={input} />
                </label>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <label className="block">
                    <span className={`text-xs ${mutedSm}`}>{copy.city}</span>
                    <input value={shippingAddress.city} onChange={(event) => setShippingAddress((current) => ({ ...current, city: event.target.value }))} className={input} />
                  </label>
                  <label className="block">
                    <span className={`text-xs ${mutedSm}`}>{copy.country}</span>
                    <input value={shippingAddress.country} onChange={(event) => setShippingAddress((current) => ({ ...current, country: event.target.value }))} className={input} />
                  </label>
                </div>
              </div>

              {checkoutOrderId ? (
                <div className={isDark ? "rounded-2xl border border-white/10 bg-black/35 p-4" : "rounded-2xl border border-stone-200 bg-stone-50 p-4"}>
                  <p className={`text-xs font-semibold uppercase tracking-[0.15em] ${mutedSm}`}>{copy.orderRef}</p>
                  <p className="mt-1 text-sm font-bold">{checkoutOrderId}</p>
                  <p className={`mt-2 text-sm ${muted}`}>{checkoutMessage ?? (checkoutStatus === "pending_seller_confirmation" ? copy.sellerWaiting : checkoutStatus === "payment_pending" ? copy.paymentPending : copy.checkoutCompleted)}</p>
                </div>
              ) : null}

              {checkoutOrderId && checkoutStatus === "payment_pending" ? (
                <button
                  type="button"
                  onClick={() => {
                    saveCheckoutDraft({
                      from: "cart",
                      orderId: checkoutOrderId,
                      items: cart.items.map((i) => ({
                        id: String(i.id),
                        label: i.title,
                        sublabel: "",
                        imageUrl: i.image,
                        qty: i.qty,
                        price: i.price,
                        currency: "EUR",
                      })),
                    });
                    router.push("/checkout/payment");
                  }}
                  className={btn}
                >
                  {copy.payNow}
                </button>
              ) : (
                <button type="button" onClick={() => void startCheckout()} disabled={!canCheckout || isSubmittingCheckout || cart.items.length === 0} className={`${btn} disabled:cursor-not-allowed disabled:opacity-50`}>
                  {isSubmittingCheckout ? `${copy.startCheckout}...` : copy.startCheckout}
                </button>
              )}

              <Link href="/store" className={`block pt-1 text-center text-xs ${muted} hover:underline`}>{copy.continueShopping}</Link>
            </div>
          </div>
        )}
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
