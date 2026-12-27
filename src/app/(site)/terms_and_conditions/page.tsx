import type { Metadata } from "next";
import { Legale as LegalPage } from "@/components/site/legale";

export const metadata: Metadata = {
  title: "Conditions d’utilisation",
  description: "Les règles d’utilisation de rapgospel.org, pour les auditeurs et les artistes.",
  alternates: { canonical: "/terms_and_conditions" },
};

export const dynamic = "force-dynamic";

const sections = [
  {
    heading: "1. Acceptance of Terms",
    content:
      "By accessing or using rapgospel.org, you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use the platform.",
  },
  {
    heading: "2. Use of the Platform",
    content: [
      "You must be at least 13 years old to use rapgospel.org.",
      "You are responsible for maintaining the confidentiality of your account credentials.",
      "You agree not to use the platform for any unlawful purpose or in any way that could damage, disable, or impair the service.",
      "You must not upload content that infringes on intellectual property rights or violates applicable laws.",
    ],
  },
  {
    heading: "3. User Content",
    content: [
      "By uploading content to rapgospel.org, you grant us a non-exclusive, worldwide, royalty-free license to host, display, and distribute that content solely for the purpose of operating the platform. You retain full ownership of your content.",
      "By asking to become an artist on rapgospel.org, you also allow us to use your artist name, your photos and your music (tracks, excerpts, covers) to promote the platform and your work: posters, social networks, the website and the app. This permission is given in the artist request form and kept with its date. Artists approved before this form are informed of this use by message.",
    ],
  },
  {
    heading: "4. Intellectual Property",
    content:
      "All platform code, design, trademarks, and original content produced by rapgospel.org are the exclusive property of rapgospel.org. You may not copy, reproduce, or redistribute any part of the platform without written permission.",
  },
  {
    heading: "5. Payments and Purchases",
    content: [
      "All purchases made through rapgospel.org are final unless otherwise stated.",
      "We use third-party payment processors and are not responsible for their terms or practices.",
      "Prices are subject to change without notice.",
      "Refunds may be requested within 14 days for digital goods that have not been downloaded.",
    ],
  },
  {
    heading: "6. Limitation of Liability",
    content:
      "rapgospel.org is provided \"as is\" without warranties of any kind. To the fullest extent permitted by law, rapgospel.org shall not be liable for any indirect, incidental, or consequential damages arising from your use of the platform.",
  },
  {
    heading: "7. Governing Law",
    content:
      "These terms are governed by and construed in accordance with applicable law. Any disputes shall be resolved through binding arbitration unless prohibited by law.",
  },
  {
    heading: "8. Changes to These Terms",
    content:
      "We reserve the right to modify these terms at any time. Continued use of the platform after changes constitutes acceptance of the new terms. We will notify registered users of material changes by email.",
  },
];

export default function Page() {
  return (
    <LegalPage
      title="Terms of Service"
      lastUpdated="March 1, 2026"
      intro="Please read these terms carefully before using rapgospel.org. These terms govern your access to and use of our platform, including all associated services."
      sections={sections}
    />
  );
}