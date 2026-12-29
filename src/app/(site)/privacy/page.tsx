import type { Metadata } from "next";
import { langue } from "@/components/site/langue";
import { Legale as LegalPage } from "@/components/site/legale";

// L'onglet suit la langue du visiteur.
export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await langue();
  return {
    title: locale === "en" ? textes.en.title : "Confidentialité",
    description: "Les données que Rap Gospel recueille, ce que nous en faisons et tes droits.",
    alternates: { canonical: "/privacy" },
  };
}

export const dynamic = "force-dynamic";

const textes = {
  fr: {
    title: "Politique de confidentialité",
    lastUpdated: "27 décembre 2026",
    intro: "Ta vie privée compte pour nous. Cette politique explique quelles données nous recueillons, comment nous les utilisons et les choix que tu as sur tes informations personnelles sur rapgospel.org.",
    sections: [
      {
        heading: "1. Les informations que nous recueillons",
        content: [
          "Informations de compte : nom, adresse e-mail, numéro de téléphone et mot de passe quand tu t'inscris. Ton numéro de téléphone n'est jamais affiché publiquement ; nous l'utilisons sur WhatsApp (Meta) seulement pour envoyer le code qui confirme qu'il est à toi, et pour que notre équipe te contacte au sujet de la plateforme.",
          "Informations de profil : nom d'utilisateur, biographie, photo de profil et liens que tu choisis de partager.",
          "Données d'utilisation : pages visitées, titres écoutés, événements consultés et recherches.",
          "Informations de paiement : traitées de façon sécurisée par des prestataires de paiement tiers. Nous ne conservons pas les données de carte bancaire.",
        ],
      },
      {
        heading: "2. Comment nous utilisons tes informations",
        content: [
          "Pour faire fonctionner et améliorer la plateforme et ses fonctionnalités.",
          "Pour personnaliser ton expérience et te montrer des contenus pertinents.",
          "Pour traiter les transactions et envoyer les confirmations d'achat.",
          "Pour t'envoyer les mises à jour importantes, les alertes de sécurité et les messages d'assistance.",
          "Pour t'écrire sur WhatsApp, au numéro que tu nous as donné, afin de te présenter les fonctionnalités de la plateforme et de te proposer de l'aide pour commencer. Tu peux nous demander d'arrêter à tout moment, en répondant au message ou en nous contactant.",
          "Pour prévenir la fraude et faire respecter nos Conditions d'utilisation.",
        ],
      },
      {
        heading: "3. Partage des informations",
        content:
          "Nous ne vendons pas tes données personnelles. Nous pouvons partager des données avec des prestataires de confiance qui nous aident à faire fonctionner la plateforme, soumis à des accords de confidentialité stricts. Nous pouvons divulguer des informations quand la loi l'exige ou pour protéger les droits et la sécurité de nos utilisateurs.",
      },
      {
        heading: "4. Durée de conservation des données",
        content:
          "Nous conservons tes données personnelles aussi longtemps que ton compte est actif ou que cela est nécessaire pour fournir les services. Tu peux supprimer ton compte à tout moment depuis l'app : Paramètres, puis «\u00a0Supprimer mon compte\u00a0». Notre équipe en garde une copie 30 jours, puis elle est effacée pour de bon. Si c'est une erreur, écris avant à hello@rapgospel.org. Si tu n'arrives plus à te connecter, écris-nous à la même adresse pour supprimer ton compte. Tes écoutes restent comptées, sans ton nom. Si tu es artiste, tu choisis si ta page et ta musique restent en ligne ; tes articles déjà publiés restent, sans ton nom d'auteur.",
      },
      {
        heading: "5. Tes droits",
        content: [
          "Accéder aux données personnelles que nous détenons sur toi.",
          "Demander la correction de données inexactes ou incomplètes.",
          "Demander la suppression de tes données, sous réserve des obligations légales.",
          "T'opposer au traitement de tes données ou le limiter.",
          "Exporter tes données dans un format portable.",
        ],
      },
      {
        heading: "6. Cookies",
        content:
          "Nous utilisons des cookies et des technologies de suivi similaires pour maintenir les sessions, retenir les préférences et analyser l'utilisation de la plateforme. Pour tous les détails, lis notre Politique relative aux cookies. Nous utilisons aussi Google Ads pour mesurer les visites du site et les résultats de nos publicités : Google reçoit l'adresse des pages où sa balise se charge et, quand tu viens d'une de nos publicités, l'identifiant de ce clic. Il utilise des cookies, et les données de ta visite pour mesurer nos publicités, seulement si tu acceptes, et tu peux changer ta réponse sur la page Politique relative aux cookies ; si tu refuses, il reçoit quand même ce signal, sans cookies. Nous avons réglé cette balise pour qu'elle refuse la publicité personnalisée.",
      },
      {
        heading: "7. Sécurité",
        content:
          "Nous appliquons des mesures de sécurité conformes aux normes du secteur, dont le chiffrement pendant le transfert (TLS), le hachage des mots de passe et des contrôles d'accès. Aucune méthode de transmission sur Internet n'est sûre à 100 % : nous ne pouvons donc pas garantir une sécurité absolue.",
      },
      {
        heading: "8. Contact",
        content:
          "Pour toute question sur la confidentialité ou pour exercer tes droits, contacte-nous à hello@rapgospel.org ou depuis notre page Contacts.",
      },
    ],
  },
  en: {
    title: "Privacy Policy",
    lastUpdated: "December 27, 2026",
    intro: "Your privacy matters to us. This policy explains what data we collect, how we use it, and the choices you have regarding your personal information on rapgospel.org.",
    sections: [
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
          "We retain your personal data for as long as your account is active or as needed to provide services. You can delete your account at any time from the app: Settings, then \"Delete my account\". Our team keeps a copy for 30 days, then it is erased for good. If it's a mistake, write to hello@rapgospel.org before then. If you can no longer sign in, write to us at the same address to have it deleted. Your plays stay counted, without your name. If you are an artist, you choose whether your page and your music stay online; your published articles stay, without your name as the author.",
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
          "For any privacy-related questions or to exercise your rights, please contact us at hello@rapgospel.org or through our Contact page.",
      },
    ],
  },
};

export default async function Page() {
  return <LegalPage {...textes[(await langue()).locale]} />;
}
