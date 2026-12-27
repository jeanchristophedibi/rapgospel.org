"use client";

import Image from "next/image";
import Link from "next/link";
import { usePreferences } from "@/components/ui/preferences-provider";

const TEXTES = {
  fr: { footer: "Pied de page", app: "L’app", about: "À propos", privacy: "Confidentialité", terms: "Conditions" },
  en: { footer: "Footer", app: "The app", about: "About", privacy: "Privacy", terms: "Terms" },
};

export function LpFooter() {
  const { locale, setLocale } = usePreferences();
  const c = TEXTES[locale];
  return (
    <footer>
      <div className="wrap">
        <Image src="/brand/mark-light.png" alt="Rap Gospel" width={40} height={40} />
        <nav aria-label={c.footer}>
          <Link href="/app">{c.app}</Link><Link href="/about">{c.about}</Link><Link href="/contact">Contact</Link><Link href="/privacy">{c.privacy}</Link><Link href="/cookies">Cookies</Link><Link href="/terms_and_conditions">{c.terms}</Link>
        </nav>
        {/* The home page has no other way to change language: the top bar keeps its menu for other pages. */}
        <button type="button" className="lang mono" lang={locale === "fr" ? "en" : "fr"} onClick={() => setLocale(locale === "fr" ? "en" : "fr")}>
          {locale === "fr" ? "English" : "Français"}
        </button>
      </div>
    </footer>
  );
}
