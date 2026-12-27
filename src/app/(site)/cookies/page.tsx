import type { Metadata } from "next";
import { Legale as LegalPage } from "@/components/site/legale";
import { ConsentChoice } from "@/components/system/google-tag";

export const metadata: Metadata = {
  title: "Cookies",
  description: "Les cookies utilisés sur rapgospel.org, ceux de Google Ads, et comment changer ton choix.",
  alternates: { canonical: "/cookies" },
};

export const dynamic = "force-dynamic";

const sections = [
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
];

export default function Page() {
  return (
    <LegalPage
      title="Cookie Policy"
      lastUpdated="December 27, 2026"
      intro="This page explains how rapgospel.org uses cookies and similar technologies, and the choices you have over how they are used."
      sections={sections}
    />
  );
}