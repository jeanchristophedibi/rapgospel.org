import type { Metadata } from "next";
import { langue } from "@/components/site/langue";
import { Legale as LegalPage } from "@/components/site/legale";

// L'onglet suit la langue du visiteur.
export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await langue();
  return {
    title: locale === "en" ? textes.en.title : "Conditions d’utilisation",
    description: "Les règles d’utilisation de rapgospel.org, pour les auditeurs et les artistes.",
    alternates: { canonical: "/terms_and_conditions" },
  };
}

export const dynamic = "force-dynamic";

const textes = {
  fr: {
    title: "Conditions d'utilisation",
    lastUpdated: "1er mars 2026",
    intro: "Lis attentivement ces conditions avant d'utiliser rapgospel.org. Elles régissent ton accès à notre plateforme et son utilisation, y compris tous les services associés.",
    sections: [
      {
        heading: "1. Acceptation des conditions",
        content:
          "En accédant à rapgospel.org ou en l'utilisant, tu acceptes d'être lié par ces Conditions d'utilisation. Si tu n'acceptes pas ces conditions, n'utilise pas la plateforme.",
      },
      {
        heading: "2. Utilisation de la plateforme",
        content: [
          "Tu dois avoir au moins 13 ans pour utiliser rapgospel.org.",
          "Tu es responsable de la confidentialité de tes identifiants de compte.",
          "Tu t'engages à ne pas utiliser la plateforme à des fins illégales ni d'une manière qui pourrait endommager, désactiver ou perturber le service.",
          "Tu ne dois pas mettre en ligne de contenu qui porte atteinte à des droits de propriété intellectuelle ou enfreint les lois applicables.",
        ],
      },
      {
        heading: "3. Contenu des utilisateurs",
        content: [
          "En mettant du contenu en ligne sur rapgospel.org, tu nous accordes une licence non exclusive, mondiale et gratuite pour héberger, afficher et distribuer ce contenu, dans le seul but de faire fonctionner la plateforme. Tu gardes l'entière propriété de ton contenu.",
          "En demandant à devenir artiste sur rapgospel.org, tu nous autorises aussi à utiliser ton nom d'artiste, tes photos et ta musique (titres, extraits, pochettes) pour promouvoir la plateforme et ton travail : affiches, réseaux sociaux, site et application. Cette autorisation est donnée dans le formulaire de demande d'artiste et conservée avec sa date. Les artistes approuvés avant ce formulaire sont informés de cette utilisation par message.",
        ],
      },
      {
        heading: "4. Propriété intellectuelle",
        content:
          "Tout le code, le design, les marques et les contenus originaux de la plateforme produits par rapgospel.org sont la propriété exclusive de rapgospel.org. Tu ne peux copier, reproduire ou redistribuer aucune partie de la plateforme sans autorisation écrite.",
      },
      {
        heading: "5. Paiements et achats",
        content: [
          "Tous les achats effectués sur rapgospel.org sont définitifs, sauf indication contraire.",
          "Nous faisons appel à des prestataires de paiement tiers et ne sommes pas responsables de leurs conditions ni de leurs pratiques.",
          "Les prix peuvent changer sans préavis.",
          "Un remboursement peut être demandé dans les 14 jours pour les biens numériques qui n'ont pas été téléchargés.",
        ],
      },
      {
        heading: "6. Limitation de responsabilité",
        content:
          "rapgospel.org est fourni « tel quel », sans garantie d'aucune sorte. Dans toute la mesure permise par la loi, rapgospel.org ne peut être tenu responsable des dommages indirects, accessoires ou consécutifs résultant de ton utilisation de la plateforme.",
      },
      {
        heading: "7. Droit applicable",
        content:
          "Ces conditions sont régies par le droit applicable et interprétées selon celui-ci. Tout litige est résolu par un arbitrage contraignant, sauf si la loi l'interdit.",
      },
      {
        heading: "8. Modification de ces conditions",
        content:
          "Nous nous réservons le droit de modifier ces conditions à tout moment. Continuer à utiliser la plateforme après une modification vaut acceptation des nouvelles conditions. Nous préviendrons les utilisateurs inscrits des changements importants par e-mail.",
      },
    ],
  },
  en: {
    title: "Terms of Service",
    lastUpdated: "March 1, 2026",
    intro: "Please read these terms carefully before using rapgospel.org. These terms govern your access to and use of our platform, including all associated services.",
    sections: [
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
    ],
  },
};

export default async function Page() {
  return <LegalPage {...textes[(await langue()).locale]} />;
}
