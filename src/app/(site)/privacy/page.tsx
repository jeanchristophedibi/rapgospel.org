import type { Metadata } from "next";
import { Legale as LegalPage } from "@/components/site/legale";

export const metadata: Metadata = {
  title: "Confidentialité",
  description: "Les données que Rap Gospel recueille, ce que nous en faisons et tes droits.",
  alternates: { canonical: "/privacy" },
};

export const dynamic = "force-dynamic";

const sections = [
  {
    heading: "1. Information We Collect",
    content: [
      "Account information: name, email address, phone number, and password when you register. Your phone number is never shown publicly; we use it on WhatsApp (Meta) only to deliver the code that confirms it is yours, and for our team to contact you about the platform.",
      "Profile information: username, biography, avatar, and links you choose to share.",
      "Usage data: pages visited, tracks played, events viewed, and search queries.",
      "Payment information: processed securely by third-party payment providers — we do not store card details.",
    ],
  },
  {
    heading: "2. How We Use Your Information",
    content: [
      "To operate and improve the platform and its features.",
      "To personalise your experience and surface relevant content.",
      "To process transactions and send purchase confirmations.",
      "To communicate important updates, security alerts, and support messages.",
      "To write to you on WhatsApp, at the number you gave us, to present the platform's features and offer help getting started. You can ask us to stop at any time, by replying to the message or by contacting us.",
      "To prevent fraud and enforce our Terms of Service.",
    ],
  },
  {
    heading: "3. Sharing of Information",
    content:
      "We do not sell your personal data. We may share data with trusted service providers who assist us in operating the platform, subject to strict confidentiality agreements. We may disclose information when required by law or to protect the rights and safety of our users.",
  },
  {
    heading: "4. Data Retention",
    content:
      "We retain your personal data for as long as your account is active or as needed to provide services. You may request deletion of your account and associated data at any time by contacting us.",
  },
  {
    heading: "5. Your Rights",
    content: [
      "Access the personal data we hold about you.",
      "Request correction of inaccurate or incomplete data.",
      "Request deletion of your data, subject to legal obligations.",
      "Object to or restrict processing of your data.",
      "Export your data in a portable format.",
    ],
  },
  {
    heading: "6. Cookies",
    content:
      "We use cookies and similar tracking technologies to maintain sessions, remember preferences, and analyse platform usage. For full details, please read our Cookie Policy. We also use Google Ads to measure visits to the site and the results of our ads: Google receives the address of the pages where its tag loads and, when you come from one of our ads, the identifier of that click. It uses cookies, and the data of your visit to measure our ads, only if you accept, and you can change your answer on the Cookie Policy page; if you refuse, it still receives that signal, without cookies. We have set this tag to refuse personalised advertising.",
  },
  {
    heading: "7. Security",
    content:
      "We implement industry-standard security measures including encryption in transit (TLS), hashed passwords, and access controls. No method of transmission over the internet is 100% secure, so we cannot guarantee absolute security.",
  },
  {
    heading: "8. Contact",
    content:
      "For any privacy-related questions or to exercise your rights, please contact us at privacy@rapgospel.org or through our Contact page.",
  },
];

export default function Page() {
  return (
    <LegalPage
      title="Privacy Policy"
      lastUpdated="December 27, 2026"
      intro="Your privacy matters to us. This policy explains what data we collect, how we use it, and the choices you have regarding your personal information on rapgospel.org."
      sections={sections}
    />
  );
}