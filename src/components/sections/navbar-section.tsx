"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/components/auth/auth-provider";
import { useInAppNotifications } from "@/components/notifications/in-app-notification-provider";
import { ApplePillSwitch } from "@/components/ui/apple-switch";
import { DropdownSelect } from "@/components/ui/dropdown-select";
import { usePreferences } from "@/components/ui/preferences-provider";
import { clearBackendAuthToken, getBackendAuthToken } from "@/lib/auth-token";
import { getPublicCartApiBaseUrl, mapCartPayload } from "@/lib/api/cart";
import { buildCurrencyUrl, getCurrencyLabel } from "@/lib/currency";
import type { Theme } from "@/lib/preferences";
import { listenerFetch } from "@/lib/api-base-url";

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

function GlobeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18" />
      <path d="M12 3a14.5 14.5 0 0 1 0 18" />
      <path d="M12 3a14.5 14.5 0 0 0 0 18" />
    </svg>
  );
}

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v3" />
      <path d="M12 19v3" />
      <path d="m4.93 4.93 2.12 2.12" />
      <path d="m16.95 16.95 2.12 2.12" />
      <path d="M2 12h3" />
      <path d="M19 12h3" />
      <path d="m4.93 19.07 2.12-2.12" />
      <path d="m16.95 7.05 2.12-2.12" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
    </svg>
  );
}

function CartIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
      <line x1="3" y1="6" x2="21" y2="6" />
      <path d="M16 10a4 4 0 0 1-8 0" />
    </svg>
  );
}

function MenuIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <path d="M4 7h16" />
      <path d="M4 12h16" />
      <path d="M4 17h16" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <path d="m6 6 12 12" />
      <path d="M18 6 6 18" />
    </svg>
  );
}

function MoreIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
      <circle cx="5" cy="12" r="1.75" />
      <circle cx="12" cy="12" r="1.75" />
      <circle cx="19" cy="12" r="1.75" />
    </svg>
  );
}

function BellIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <path d="M15 17h5l-1.4-1.4A2 2 0 0 1 18 14.2V11a6 6 0 1 0-12 0v3.2a2 2 0 0 1-.6 1.4L4 17h5" />
      <path d="M10 20a2 2 0 0 0 4 0" />
    </svg>
  );
}

function NavbarMusicNotes() {
  const [direction, setDirection] = useState<"forward" | "reverse">("forward");

  useEffect(() => {
    setDirection(Math.random() < 0.5 ? "forward" : "reverse");
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 left-0 right-0 hidden overflow-hidden md:block"
    >
      <div className={`rg-navbar-notes rg-navbar-notes--${direction} absolute inset-x-0 bottom-0`}>
        <span className="rg-navbar-note rg-navbar-note--1">♪</span>
        <span className="rg-navbar-note rg-navbar-note--2">♫</span>
        <span className="rg-navbar-runner">
          <span className="rg-navbar-runner-halo" />
          <span className="rg-navbar-runner-head" />
          <span className="rg-navbar-runner-torso" />
          <span className="rg-navbar-runner-arm rg-navbar-runner-arm-left" />
          <span className="rg-navbar-runner-arm rg-navbar-runner-arm-right" />
          <span className="rg-navbar-runner-leg rg-navbar-runner-leg-left" />
          <span className="rg-navbar-runner-leg rg-navbar-runner-leg-right" />
        </span>
        <span className="rg-navbar-note rg-navbar-note--3">♬</span>
        <span className="rg-navbar-note rg-navbar-note--4">♩</span>
      </div>
    </div>
  );
}

type NavItem = { href: string; label: string };

type NavbarSectionComponent = () => React.JSX.Element;

function NavbarSectionView({ variant }: { variant: Theme }) {
  const { locale, setLocale, theme, setTheme, currency, setCurrency, supportedCurrencies } = usePreferences();
  const isDark = variant === "dark";
  const logoSrc = isDark ? "/brand/mark-light.png" : "/brand/mark-dark.png";
  const pathname = usePathname();
  const router = useRouter();
  const { user: sessionUser, setUser } = useAuth();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useInAppNotifications();
  const [isMounted, setIsMounted] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [cartVersion, setCartVersion] = useState(0);
  useEffect(() => {
    const bump = () => setCartVersion((v) => v + 1);
    window.addEventListener("rg-cart-changed", bump);
    return () => window.removeEventListener("rg-cart-changed", bump);
  }, []);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [desktopMenuOpen, setDesktopMenuOpen] = useState(false);
  const [desktopCurrencyOpen, setDesktopCurrencyOpen] = useState(false);
  const [desktopNotificationsOpen, setDesktopNotificationsOpen] = useState(false);
  const [mobileCurrencyOpen, setMobileCurrencyOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setDesktopMenuOpen(false);
    setDesktopCurrencyOpen(false);
    setDesktopNotificationsOpen(false);
    setMobileCurrencyOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) {
      return;
    }

    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (!desktopMenuOpen) {
      return;
    }

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof HTMLElement)) {
        return;
      }

      if (target.closest("[data-rg-desktop-menu]")) {
        return;
      }

      setDesktopMenuOpen(false);
      setDesktopCurrencyOpen(false);
      setDesktopNotificationsOpen(false);
    };

    window.addEventListener("pointerdown", handlePointerDown);
    return () => window.removeEventListener("pointerdown", handlePointerDown);
  }, [desktopMenuOpen]);

  useEffect(() => {
    const apiBaseUrl = getPublicCartApiBaseUrl();
    const token = getBackendAuthToken();

    if (!apiBaseUrl || !token) {
      setCartCount(0);
      return;
    }

    const controller = new AbortController();

    listenerFetch(buildCurrencyUrl(`${apiBaseUrl}/cart`, currency), {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error("Unable to load cart.");
        }

        return response.json() as Promise<Record<string, unknown>>;
      })
      .then((payload) => {
        const cart = mapCartPayload(payload);
        setCartCount(cart.items.reduce((sum, item) => sum + item.qty, 0));
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }

        setCartCount(0);
      });

    return () => controller.abort();
  }, [currency, sessionUser, cartVersion]);

  const handleCurrencyChange = (nextCurrency: string) => {
    setCurrency(nextCurrency as typeof currency);
    setDesktopCurrencyOpen(false);
    setDesktopNotificationsOpen(false);
    setMobileCurrencyOpen(false);
    const params = new URLSearchParams(typeof window === "undefined" ? "" : window.location.search);
    params.set("currency", nextCurrency);
    router.push(`${pathname}${params.size > 0 ? `?${params.toString()}` : ""}`);
    router.refresh();
  };

  const navItems: NavItem[] = [
    { href: "/", label: locale === "fr" ? "Accueil" : "Home" },
    { href: "/tracks", label: locale === "fr" ? "Titres" : "Tracks" },
    { href: "/artists", label: locale === "fr" ? "Artistes" : "Artists" },
    { href: "/playlists", label: "Playlists" },
    { href: "/store", label: locale === "fr" ? "Boutique" : "Store" },
  ];

  const mobileQuickLinks: NavItem[] = navItems.slice(1, 5);

  const isActive = (href: string) => {
    if (href === "/") {
      return pathname === "/";
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const desktopLinkClassName = (href: string) => {
    const active = isActive(href);

    if (isDark) {
      return active
        ? "relative text-white after:absolute after:-bottom-2 after:left-0 after:h-0.5 after:w-full after:rounded-full after:bg-white"
        : "relative text-zinc-300 hover:text-white";
    }

    return active
      ? "relative text-stone-950 after:absolute after:-bottom-2 after:left-0 after:h-0.5 after:w-full after:rounded-full after:bg-stone-950"
      : "relative text-stone-600 hover:text-stone-950";
  };

  const mobileLinkClassName = (href: string) => {
    const active = isActive(href);

    if (isDark) {
      return active
        ? "border-white/25 bg-white text-black"
        : "border-white/10 bg-white/5 text-zinc-200";
    }

    return active
      ? "border-stone-400 bg-stone-950 text-white"
      : "border-stone-300 bg-white text-stone-700";
  };

  const surfaceClassName = isDark
    ? "border-white/10 bg-black/88 text-white"
    : "border-stone-300 bg-white/92 text-stone-950";

  const iconButtonClassName = isDark
    ? "relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-zinc-950/90 text-zinc-100 shadow-lg shadow-black/10 hover:bg-zinc-900"
    : "relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-stone-300 bg-white text-stone-700 shadow-lg shadow-stone-200/40 hover:bg-stone-100";

  const cartHref = sessionUser ? "/dashboard/cart" : "/product_cart";
  const accountHref = sessionUser ? "/dashboard" : "/users/sign_in";
  const accountLabel = sessionUser ? sessionUser.name : locale === "fr" ? "Connexion" : "Log in";
  const registerLabel = locale === "fr" ? "Inscription" : "Register";
  const loginLabel = locale === "fr" ? "Connexion" : "Login";
  const dashboardLabel = locale === "fr" ? "Mon dashboard" : "My dashboard";
  const signOutLabel = locale === "fr" ? "Se deconnecter" : "Sign out";
  const signingOutLabel = locale === "fr" ? "Deconnexion..." : "Signing out...";
  const currencyLabel = locale === "fr" ? "Devise" : "Currency";
  const notificationsLabel = locale === "fr" ? "Informations" : "Updates";
  const markAllLabel = locale === "fr" ? "Tout lire" : "Mark all read";
  const emptyNotificationsLabel = locale === "fr" ? "Aucune information pour le moment." : "No updates for now.";
  const notificationLevels: Record<string, string> = {
    success: isDark ? "bg-emerald-400" : "bg-emerald-500",
    warning: isDark ? "bg-amber-300" : "bg-amber-500",
    danger: isDark ? "bg-rose-400" : "bg-rose-500",
    info: isDark ? "bg-sky-400" : "bg-sky-500",
  };

  const handleSignOut = async () => {
    try {
      setIsSigningOut(true);
      await fetch("/api/auth/sign-out", { method: "POST" });
      clearBackendAuthToken();
      setUser(null);
      setDesktopMenuOpen(false);
      router.push("/users/sign_in");
      router.refresh();
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <>
      <nav className={`sticky top-0 z-50 border-b backdrop-blur-md ${surfaceClassName} relative overflow-hidden`}>
        <NavbarMusicNotes />
        <div className="mx-auto max-w-7xl px-4 sm:px-8">
          <div className="flex min-h-16 items-center justify-between gap-3 py-3">
            <Link href="/" className="flex min-w-0 items-center gap-3">
              <Image key={logoSrc} src={logoSrc} alt="rapgospel.org" width={36} height={36} className="h-9 w-auto shrink-0" />
              <div className="min-w-0">
                <span className={isDark ? "block truncate text-lg font-black italic uppercase tracking-tight text-white [font-family:var(--font-archivo)] [font-stretch:125%]" : "block truncate text-lg font-black italic uppercase tracking-tight text-stone-900 [font-family:var(--font-archivo)] [font-stretch:125%]"}>
                  Rap Gospel
                </span>
              </div>
            </Link>

            <div className={isDark ? "relative z-[1] hidden items-center gap-6 text-sm md:flex" : "relative z-[1] hidden items-center gap-6 text-sm md:flex"}>
              {navItems.map((item) => (
                <Link key={item.href} href={item.href} className={desktopLinkClassName(item.href)}>
                  {item.label}
                </Link>
              ))}
            </div>

            <div className="hidden items-center gap-2 md:flex">
              <Link href="/search" aria-label={locale === "fr" ? "Rechercher" : "Search"} className={iconButtonClassName}>
                <SearchIcon />
              </Link>

              {sessionUser ? (
                <div className="relative" data-rg-desktop-menu>
                  <button
                    type="button"
                    aria-label={notificationsLabel}
                    aria-expanded={desktopNotificationsOpen}
                    onClick={() => setDesktopNotificationsOpen((value) => !value)}
                    className={iconButtonClassName}
                  >
                    <BellIcon />
                    {unreadCount > 0 ? (
                      <span className="absolute -right-1.5 -top-1.5 inline-flex min-w-5 items-center justify-center rounded-full bg-brand-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                        {unreadCount > 99 ? "99+" : unreadCount}
                      </span>
                    ) : null}
                  </button>

                  {desktopNotificationsOpen ? (
                    <div className={isDark ? "rg-apple-popup absolute right-0 top-[calc(100%+0.75rem)] z-50 w-[24rem] border border-white/10 p-4 text-white shadow-2xl shadow-black/25" : "rg-apple-popup absolute right-0 top-[calc(100%+0.75rem)] z-50 w-[24rem] border border-stone-300/80 p-4 text-stone-950 shadow-2xl shadow-stone-200/50"}>
                      <div className="flex items-center justify-between gap-3">
                        <p className={isDark ? "text-[11px] uppercase tracking-[0.22em] text-zinc-500" : "text-[11px] uppercase tracking-[0.22em] text-stone-500"}>
                          {notificationsLabel}
                        </p>
                        {unreadCount > 0 ? (
                          <button
                            type="button"
                            onClick={() => void markAllAsRead()}
                            className={isDark ? "text-xs font-semibold text-zinc-300 hover:text-white" : "text-xs font-semibold text-stone-600 hover:text-stone-950"}
                          >
                            {markAllLabel}
                          </button>
                        ) : null}
                      </div>

                      <div className="mt-4 space-y-3">
                        {notifications.length > 0 ? notifications.map((notification) => (
                          <button
                            key={notification.id}
                            type="button"
                            onClick={() => void markAsRead(notification.internal_id)}
                            className={isDark ? "flex w-full items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-3 text-left hover:bg-white/10" : "flex w-full items-start gap-3 rounded-2xl border border-stone-200 bg-stone-50 p-3 text-left hover:bg-stone-100"}
                          >
                            <span className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${notificationLevels[notification.level] ?? notificationLevels.info}`} />
                            <span className="min-w-0 flex-1">
                              <span className="block text-sm font-semibold">{notification.title}</span>
                              {notification.message ? (
                                <span className={isDark ? "mt-1 block text-xs leading-5 text-zinc-400" : "mt-1 block text-xs leading-5 text-stone-500"}>{notification.message}</span>
                              ) : null}
                              {notification.read_at ? null : (
                                <span className="mt-2 inline-flex rounded-full bg-brand-600 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-white">New</span>
                              )}
                            </span>
                          </button>
                        )) : (
                          <div className={isDark ? "rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-zinc-400" : "rounded-2xl border border-stone-200 bg-stone-50 p-4 text-sm text-stone-500"}>
                            {emptyNotificationsLabel}
                          </div>
                        )}
                      </div>
                    </div>
                  ) : null}
                </div>
              ) : null}

              {isMounted && cartCount > 0 ? (
                <Link href={cartHref} aria-label={locale === "fr" ? "Panier" : "Cart"} className={iconButtonClassName}>
                  <CartIcon />
                  {cartCount > 0 ? (
                    <span className="absolute -right-1.5 -top-1.5 inline-flex min-w-5 items-center justify-center rounded-full bg-brand-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                      {cartCount > 99 ? "99+" : cartCount}
                    </span>
                  ) : null}
                </Link>
              ) : null}

              {sessionUser ? (
              <div className="relative" data-rg-desktop-menu>
                  <button
                    type="button"
                    onClick={() => setDesktopMenuOpen((value) => !value)}
                    aria-expanded={desktopMenuOpen}
                    aria-label={sessionUser
                      ? (locale === "fr" ? "Ouvrir les options du compte" : "Open account options")
                      : (locale === "fr" ? "Ouvrir les options visiteur" : "Open guest options")}
                    className={sessionUser
                      ? (isDark
                        ? "inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-3 py-2 text-xs font-semibold text-white hover:bg-white/10"
                        : "inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-900 hover:bg-stone-100")
                      : iconButtonClassName}
                  >
                    {sessionUser ? (
                      <>
                        <span className={isDark ? "flex h-6 w-6 items-center justify-center rounded-full bg-brand-600 text-[10px] text-white" : "flex h-6 w-6 items-center justify-center rounded-full bg-stone-950 text-[10px] text-white"}>
                          {sessionUser.name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase()}
                        </span>
                        <span className="sr-only">{accountLabel}</span>
                        <MoreIcon />
                      </>
                    ) : (
                      <MoreIcon />
                    )}
                  </button>

                  {desktopMenuOpen ? (
                    <div className={isDark ? "rg-apple-popup absolute right-0 top-[calc(100%+0.75rem)] z-50 w-[22rem] border border-white/10 p-4 text-white shadow-2xl shadow-black/25" : "rg-apple-popup absolute right-0 top-[calc(100%+0.75rem)] z-50 w-[22rem] border border-stone-300/80 p-4 text-stone-950 shadow-2xl shadow-stone-200/50"}>
                      <div className="space-y-4">
                        <div>
                          <p className={isDark ? "text-[11px] uppercase tracking-[0.22em] text-zinc-500" : "text-[11px] uppercase tracking-[0.22em] text-stone-500"}>
                            {locale === "fr" ? "Preferences" : "Preferences"}
                          </p>
                          <div className="mt-3 grid gap-3">
                            <ApplePillSwitch
                              value={locale}
                              onChange={setLocale}
                              isDark={isDark}
                              ariaLabel={locale === "fr" ? "Choix de la langue" : "Language switch"}
                              className="w-full"
                              options={[
                                { value: "fr", label: "FR", icon: <GlobeIcon /> },
                                { value: "en", label: "EN", icon: <GlobeIcon /> },
                              ]}
                            />

                            <ApplePillSwitch
                              value={theme}
                              onChange={setTheme}
                              isDark={isDark}
                              ariaLabel={locale === "fr" ? "Choix du theme" : "Theme switch"}
                              className="w-full"
                              options={[
                                { value: "light", label: "Light", icon: <SunIcon /> },
                                { value: "dark", label: "Dark", icon: <MoonIcon /> },
                              ]}
                            />

                            <DropdownSelect
                              label={currencyLabel}
                              valueLabel={getCurrencyLabel(currency)}
                              isDark={isDark}
                              isOpen={desktopCurrencyOpen}
                              onToggle={() => setDesktopCurrencyOpen((value) => !value)}
                              ariaLabel={locale === "fr" ? "Choix de la devise" : "Currency switch"}
                              leadingIcon={<GlobeIcon />}
                              selectedValue={currency}
                              onSelect={handleCurrencyChange}
                              options={supportedCurrencies.map((item) => ({
                                value: item,
                                label: getCurrencyLabel(item),
                              }))}
                            />
                          </div>
                        </div>

                        <div className={isDark ? "border-t border-white/10 pt-4" : "border-t border-stone-200 pt-4"}>
                          <p className={isDark ? "text-[11px] uppercase tracking-[0.22em] text-zinc-500" : "text-[11px] uppercase tracking-[0.22em] text-stone-500"}>
                            {locale === "fr" ? "Compte" : "Account"}
                          </p>
                          {sessionUser ? (
                            <div className="mt-3 grid gap-3">
                              <Link href="/dashboard" className={isDark ? "rounded-2xl bg-white px-4 py-3 text-center text-sm font-semibold text-black hover:bg-zinc-200" : "rounded-2xl bg-stone-950 px-4 py-3 text-center text-sm font-semibold text-white hover:bg-stone-800"}>
                                {dashboardLabel}
                              </Link>
                              <button
                                type="button"
                                onClick={handleSignOut}
                                disabled={isSigningOut}
                                className={isDark ? "rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-center text-sm font-semibold text-white hover:bg-white/10 disabled:opacity-50" : "rounded-2xl border border-stone-300 bg-white px-4 py-3 text-center text-sm font-semibold text-stone-900 hover:bg-stone-100 disabled:opacity-50"}
                              >
                                {isSigningOut ? signingOutLabel : signOutLabel}
                              </button>
                            </div>
                          ) : (
                            <div className="mt-3 grid grid-cols-2 gap-3">
                              <Link href="/users/sign_up" className={isDark ? "rounded-2xl bg-white px-4 py-3 text-center text-sm font-semibold text-black hover:bg-zinc-200" : "rounded-2xl bg-stone-950 px-4 py-3 text-center text-sm font-semibold text-white hover:bg-stone-800"}>
                                {registerLabel}
                              </Link>
                              <Link href="/users/sign_in" className={isDark ? "rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-center text-sm font-semibold text-white hover:bg-white/10" : "rounded-2xl border border-stone-300 bg-white px-4 py-3 text-center text-sm font-semibold text-stone-900 hover:bg-stone-100"}>
                                {loginLabel}
                              </Link>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>

            <div className="flex items-center gap-2 md:hidden">
              <Link href="/search" aria-label={locale === "fr" ? "Rechercher" : "Search"} className={iconButtonClassName}>
                <SearchIcon />
              </Link>

              {sessionUser ? (
                <button
                  type="button"
                  aria-label={notificationsLabel}
                  onClick={() => setMobileMenuOpen((value) => !value)}
                  className={iconButtonClassName}
                >
                  <BellIcon />
                  {unreadCount > 0 ? (
                    <span className="absolute -right-1.5 -top-1.5 inline-flex min-w-5 items-center justify-center rounded-full bg-brand-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                  ) : null}
                </button>
              ) : null}

              {isMounted && cartCount > 0 ? (
                <Link href={cartHref} aria-label={locale === "fr" ? "Panier" : "Cart"} className={iconButtonClassName}>
                  <CartIcon />
                  {cartCount > 0 ? (
                    <span className="absolute -right-1.5 -top-1.5 inline-flex min-w-5 items-center justify-center rounded-full bg-brand-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                      {cartCount > 99 ? "99+" : cartCount}
                    </span>
                  ) : null}
                </Link>
              ) : null}

              {sessionUser ? (
              <button
                type="button"
                onClick={() => setMobileMenuOpen((value) => !value)}
                aria-expanded={mobileMenuOpen}
                aria-label={mobileMenuOpen ? (locale === "fr" ? "Fermer le menu" : "Close menu") : (locale === "fr" ? "Ouvrir le menu" : "Open menu")}
                className={iconButtonClassName}
              >
                {mobileMenuOpen ? <CloseIcon /> : <MenuIcon />}
              </button>
              ) : null}
            </div>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-3 md:hidden">
            {mobileQuickLinks.map((item) => (
              <Link key={item.href} href={item.href} className={`inline-flex min-h-11 items-center whitespace-nowrap rounded-full border px-4 text-sm font-semibold ${mobileLinkClassName(item.href)}`}>
                {item.label}
              </Link>
            ))}
          </div>

        </div>
      </nav>

      {mobileMenuOpen ? (
        <div className="fixed inset-0 z-40 md:hidden">
          <button
            type="button"
            aria-label={locale === "fr" ? "Fermer le menu" : "Close menu"}
            onClick={() => setMobileMenuOpen(false)}
            className="rg-apple-backdrop absolute inset-0"
          />

          <div className={isDark ? "rg-apple-popup rg-mobile-sheet absolute inset-x-3 top-[5.85rem] bottom-6 flex flex-col gap-5 overflow-y-auto px-5 pb-[calc(2.25rem+env(safe-area-inset-bottom))] pt-6 text-white sm:inset-x-4 sm:top-[5.9rem] sm:bottom-5 sm:gap-6 sm:px-6 sm:pt-6" : "rg-apple-popup rg-mobile-sheet absolute inset-x-3 top-[5.85rem] bottom-6 flex flex-col gap-5 overflow-y-auto px-5 pb-[calc(2.25rem+env(safe-area-inset-bottom))] pt-6 text-stone-950 sm:inset-x-4 sm:top-[5.9rem] sm:bottom-5 sm:gap-6 sm:px-6 sm:pt-6"}>
            <div className={isDark ? "rounded-[1.75rem] border border-white/10 bg-zinc-950/55 p-4" : "rounded-[1.75rem] border border-stone-300/80 bg-white/70 p-4"}>
              <p className={isDark ? "text-[11px] uppercase tracking-[0.22em] text-zinc-500" : "text-[11px] uppercase tracking-[0.22em] text-stone-500"}>
                {locale === "fr" ? "Acces rapide" : "Quick access"}
              </p>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <Link href={accountHref} className={isDark ? "rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-white" : "rounded-2xl border border-stone-300 bg-stone-50 px-4 py-3 text-sm font-semibold text-stone-900"}>
                  {sessionUser ? (locale === "fr" ? "Mon dashboard" : "My dashboard") : accountLabel}
                </Link>
                <Link href={cartHref} className={isDark ? "rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-white" : "rounded-2xl border border-stone-300 bg-stone-50 px-4 py-3 text-sm font-semibold text-stone-900"}>
                  {locale === "fr" ? "Panier" : "Cart"}
                </Link>
              </div>
            </div>

            <div className="grid gap-3">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={isDark
                    ? `rounded-2xl border px-4 py-4 text-sm font-semibold ${isActive(item.href) ? "border-white/25 bg-white text-black" : "border-white/10 bg-zinc-950/80 text-white"}`
                    : `rounded-2xl border px-4 py-4 text-sm font-semibold ${isActive(item.href) ? "border-stone-400 bg-stone-950 text-white" : "border-stone-300 bg-white text-stone-900"}`}
                >
                  {item.label}
                </Link>
              ))}
            </div>

            {sessionUser ? (
              <div className={isDark ? "rounded-[1.75rem] border border-white/10 bg-zinc-950/55 p-4" : "rounded-[1.75rem] border border-stone-300/80 bg-white/70 p-4"}>
                <div className="flex items-center justify-between gap-3">
                  <p className={isDark ? "text-[11px] uppercase tracking-[0.22em] text-zinc-500" : "text-[11px] uppercase tracking-[0.22em] text-stone-500"}>
                    {notificationsLabel}
                  </p>
                  {unreadCount > 0 ? (
                    <button
                      type="button"
                      onClick={() => void markAllAsRead()}
                      className={isDark ? "text-xs font-semibold text-zinc-300" : "text-xs font-semibold text-stone-600"}
                    >
                      {markAllLabel}
                    </button>
                  ) : null}
                </div>
                <div className="mt-4 space-y-3">
                  {notifications.length > 0 ? notifications.map((notification) => (
                    <button
                      key={notification.id}
                      type="button"
                      onClick={() => void markAsRead(notification.internal_id)}
                      className={isDark ? "flex w-full items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-3 text-left" : "flex w-full items-start gap-3 rounded-2xl border border-stone-200 bg-stone-50 p-3 text-left"}
                    >
                      <span className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${notificationLevels[notification.level] ?? notificationLevels.info}`} />
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold">{notification.title}</span>
                        {notification.message ? (
                          <span className={isDark ? "mt-1 block text-xs leading-5 text-zinc-400" : "mt-1 block text-xs leading-5 text-stone-500"}>{notification.message}</span>
                        ) : null}
                      </span>
                    </button>
                  )) : (
                    <div className={isDark ? "rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-zinc-400" : "rounded-2xl border border-stone-200 bg-stone-50 p-4 text-sm text-stone-500"}>
                      {emptyNotificationsLabel}
                    </div>
                  )}
                </div>
              </div>
            ) : null}

            <div className={isDark ? "rounded-[1.75rem] border border-white/10 bg-zinc-950/55 p-4" : "rounded-[1.75rem] border border-stone-300/80 bg-white/70 p-4"}>
              <p className={isDark ? "text-[11px] uppercase tracking-[0.22em] text-zinc-500" : "text-[11px] uppercase tracking-[0.22em] text-stone-500"}>
                {locale === "fr" ? "Preferences" : "Preferences"}
              </p>
              <div className="mt-4 grid gap-3">
                <ApplePillSwitch
                  value={locale}
                  onChange={setLocale}
                  isDark={isDark}
                  ariaLabel={locale === "fr" ? "Choix de la langue" : "Language switch"}
                  className="w-full"
                  options={[
                    { value: "fr", label: "FR", icon: <GlobeIcon /> },
                    { value: "en", label: "EN", icon: <GlobeIcon /> },
                  ]}
                />
                <ApplePillSwitch
                  value={theme}
                  onChange={setTheme}
                  isDark={isDark}
                  ariaLabel={locale === "fr" ? "Choix du theme" : "Theme switch"}
                  className="w-full"
                  options={[
                    { value: "light", label: "Light", icon: <SunIcon /> },
                    { value: "dark", label: "Dark", icon: <MoonIcon /> },
                  ]}
                />
                <DropdownSelect
                  label={currencyLabel}
                  valueLabel={getCurrencyLabel(currency)}
                  isDark={isDark}
                  isOpen={mobileCurrencyOpen}
                  onToggle={() => setMobileCurrencyOpen((value) => !value)}
                  ariaLabel={locale === "fr" ? "Choix de la devise" : "Currency switch"}
                  leadingIcon={<GlobeIcon />}
                  selectedValue={currency}
                  onSelect={handleCurrencyChange}
                  options={supportedCurrencies.map((item) => ({
                    value: item,
                    label: getCurrencyLabel(item),
                  }))}
                />
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

function DarkNavbarSection() {
  return <NavbarSectionView variant="dark" />;
}

function LightNavbarSection() {
  return <NavbarSectionView variant="light" />;
}

const navbarSectionsByTheme: Record<Theme, NavbarSectionComponent> = {
  dark: DarkNavbarSection,
  light: LightNavbarSection,
};

export function NavbarSection() {
  const { theme } = usePreferences();
  const Component = navbarSectionsByTheme[theme] ?? DarkNavbarSection;

  return <Component />;
}
