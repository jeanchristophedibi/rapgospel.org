import type { Metadata } from "next";
import { LandingPage } from "@/components/landing/landing-page";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const revalidate = 60;

export const metadata: Metadata = { alternates: { canonical: "/" } };

// Tells search engines the site's name and logo.
const STRUCTURED_DATA = JSON.stringify({
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: SITE_NAME, url: `${SITE_URL}/`, logo: `${SITE_URL}/logo/logo-black.png`, sameAs: ["https://www.tiktok.com/@rapgospel.org"] },
    { "@type": "WebSite", name: SITE_NAME, alternateName: "rapgospel.org", url: `${SITE_URL}/`, inLanguage: "fr", publisher: { "@id": `${SITE_URL}/#organization` } },
  ],
});

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: STRUCTURED_DATA }} />
      <LandingPage />
    </>
  );
}
