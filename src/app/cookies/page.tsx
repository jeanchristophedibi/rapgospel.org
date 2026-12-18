import { LegalPage } from "@/components/legal/legal-page";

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
      lastUpdated="March 1, 2026"
      intro="This page explains how rapgospel.org uses cookies and similar technologies, and the choices you have over how they are used."
      sections={sections}
    />
  );
}