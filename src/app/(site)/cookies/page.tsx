import type { Metadata } from "next";
import { langue } from "@/components/site/langue";
import { Legale as LegalPage } from "@/components/site/legale";
import { ConsentChoice } from "@/components/system/google-tag";

export const metadata: Metadata = {
  title: "Cookies",
  description: "Les cookies utilisés sur rapgospel.org, ceux de Google Ads, et comment changer ton choix.",
  alternates: { canonical: "/cookies" },
};

export const dynamic = "force-dynamic";

const textes = {
  fr: {
    title: "Politique relative aux cookies",
    lastUpdated: "27 décembre 2026",
    intro: "Cette page explique comment rapgospel.org utilise les cookies et les technologies similaires, et les choix que tu as sur leur utilisation.",
    sections: [
      {
        heading: "Que sont les cookies",
        content:
          "Les cookies sont de petits fichiers texte enregistrés sur ton appareil quand tu visites un site. Ils permettent au site de retenir tes préférences, de te garder connecté et de comprendre comment tu utilises la plateforme.",
      },
      {
        heading: "Les types de cookies que nous utilisons",
        content: [
          "Cookies essentiels : nécessaires au fonctionnement de la plateforme (gestion des sessions, authentification et sécurité).",
          "Cookies de préférences : retiennent tes réglages, comme la langue et le thème (mode sombre ou clair).",
          "Cookies d'analyse : nous aident à comprendre la fréquentation et à améliorer l'expérience.",
          "Cookies du lecteur : retiennent ta position de lecture et tes réglages de volume.",
        ],
      },
      {
        heading: "Gérer les cookies",
        content:
          "Tu peux contrôler ou supprimer les cookies dans les réglages de ton navigateur. Désactiver les cookies essentiels peut empêcher certaines parties de la plateforme de fonctionner correctement. Pour les cookies d'analyse et de préférences, tu peux les refuser à tout moment dans les réglages de ton compte.",
      },
      {
        heading: "Les cookies de Google Ads",
        content: [
          "Nous utilisons Google Ads pour savoir si nos publicités fonctionnent : les visites du site, et ce que font les gens après être venus d'une de nos publicités.",
          "Les cookies de Google Ads sont refusés tant que tu ne les acceptes pas. Si tu acceptes, Google peut enregistrer sur ce site des cookies dont le nom commence par _gcl_ (comme _gcl_au et _gcl_aw), gardés 90 jours au plus, utiliser ses propres cookies sur ses propres sites, et utiliser les données de ta visite pour mesurer nos publicités, par exemple pour relier une inscription à la publicité qui t'a amené ici.",
          "Si tu refuses, ou si tu ne réponds pas, Google reçoit quand même un signal sans cookies quand tu ouvres le site : l'adresse de la page (avec l'identifiant du clic sur la publicité, si tu viens d'une publicité), le type de ton navigateur, l'heure, et le fait que les cookies sont refusés.",
          "Si tu refuses, ou si tu ne réponds pas, cette balise est réglée pour refuser l'utilisation de tes données pour la publicité. Quelle que soit ta réponse, elle est réglée pour refuser la publicité personnalisée.",
          "Ta réponse est gardée sur cet appareil seulement. Tu peux la changer ici à tout moment : refuser supprime aussi les cookies _gcl_ de ce site.",
        ],
        action: <ConsentChoice />,
      },
      {
        heading: "Cookies de tiers",
        content:
          "Certaines fonctionnalités, comme les lecteurs intégrés ou les paiements, peuvent utiliser des cookies déposés par des services tiers. Nous ne contrôlons pas ces cookies et te conseillons de lire les politiques de confidentialité de ces services.",
      },
      {
        heading: "Mises à jour de cette politique",
        content:
          "Nous pouvons mettre à jour cette Politique relative aux cookies de temps en temps. Les changements seront publiés sur cette page avec une nouvelle date. Continuer à utiliser rapgospel.org vaut acceptation de ces changements.",
      },
    ],
  },
  en: {
    title: "Cookie Policy",
    lastUpdated: "December 27, 2026",
    intro: "This page explains how rapgospel.org uses cookies and similar technologies, and the choices you have over how they are used.",
    sections: [
      {
        heading: "What Are Cookies",
        content:
          "Cookies are small text files stored on your device when you visit a website. They allow the site to remember your preferences, keep you logged in, and understand how you interact with the platform.",
      },
      {
        heading: "Types of Cookies We Use",
        content: [
          "Essential cookies: required for the platform to function — session management, authentication, and security.",
          "Preference cookies: remember your settings such as language and theme (dark/light mode).",
          "Analytics cookies: help us understand traffic patterns and improve the user experience.",
          "Player cookies: remember your playback position and volume settings.",
        ],
      },
      {
        heading: "Managing Cookies",
        content:
          "You can control or delete cookies through your browser settings. Disabling essential cookies may prevent parts of the platform from working correctly. For analytics and preference cookies, you can opt out at any time from your account settings.",
      },
      {
        heading: "Google Ads Cookies",
        content: [
          "We use Google Ads to measure whether our ads work: visits to the site, and what people do after coming from one of our ads.",
          "Google Ads cookies are refused until you accept them. If you accept, Google may store cookies on this site whose names start with _gcl_ (such as _gcl_au and _gcl_aw), kept for up to 90 days, use its own cookies on its own sites, and use the data of your visit to measure our ads, for example to link a sign-up to the ad that brought you here.",
          "If you refuse, or do not answer, Google still receives a signal without cookies when you open the site: the address of the page (with the identifier of the ad click, if you came from an ad), your browser type, the time, and the fact that cookies are refused.",
          "If you refuse, or do not answer, this tag is set to refuse the use of your data for advertising. Whatever you answer, it is set to refuse personalised advertising.",
          "Your answer is kept on this device only. You can change it here at any time: refusing also deletes the _gcl_ cookies of this site.",
        ],
        action: <ConsentChoice />,
      },
      {
        heading: "Third-Party Cookies",
        content:
          "Some features — such as embedded players or payment flows — may use cookies set by third-party services. We do not control these cookies and recommend reading the privacy policies of those services.",
      },
      {
        heading: "Updates to This Policy",
        content:
          "We may update this Cookie Policy from time to time. Changes will be posted on this page with an updated date. Continued use of rapgospel.org constitutes your acceptance of any changes.",
      },
    ],
  },
};

export default async function Page() {
  return <LegalPage {...textes[(await langue()).locale]} />;
}
