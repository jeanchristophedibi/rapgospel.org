"use client";

import { NavbarSection } from "@/components/sections/navbar-section";
import { LpFooter } from "@/components/landing/lp-footer";
import { usePreferences } from "@/components/ui/preferences-provider";
import "@/components/landing/landing.css";

const WEB_APP = "https://app.rapgospel.org";
// Address of the signed APK. While it is empty, the Android card says "coming soon" and offers the web app.
const ANDROID_APK: string = "";

const FR = {
  kick: "L’app",
  title: "Rap Gospel dans ta poche.",
  lead: "Les titres, les artistes et ton verset du jour, à un geste de ton écran d’accueil.",
  apk: {
    status: "Application Android",
    text: "Le fichier vient directement de rapgospel.org, sans passer par le Play Store.",
    button: "Télécharger pour Android",
    steps: ["Télécharge le fichier, puis ouvre-le.", "Si ton téléphone le demande, autorise l’installation depuis ton navigateur.", "Touche «\u00a0Installer\u00a0»."],
  },
  soon: {
    status: "Application bientôt disponible",
    text: "L’application Android est en préparation. En attendant, installe la version web : elle s’ouvre comme une app.",
    button: "Ouvrir la version web",
    steps: ["Ouvre app.rapgospel.org dans Chrome.", "Touche le menu ⋮ en haut à droite.", "Touche «\u00a0Ajouter à l’écran d’accueil\u00a0», puis «\u00a0Installer\u00a0»."],
  },
  apple: {
    status: "Sans passer par l’App Store",
    text: "Sur iPhone et iPad, Rap Gospel s’installe depuis Safari.",
    button: "Ouvrir app.rapgospel.org",
    steps: ["Ouvre app.rapgospel.org dans Safari.", "Touche le bouton Partager. S’il n’est pas visible, touche d’abord «\u00a0•••\u00a0».", "Choisis «\u00a0Sur l’écran d’accueil\u00a0», puis «\u00a0Ajouter\u00a0»."],
  },
};
const EN: typeof FR = {
  kick: "The app",
  title: "Rap Gospel in your pocket.",
  lead: "The songs, the artists and your verse of the day, one tap from your home screen.",
  apk: {
    status: "Android app",
    text: "The file comes straight from rapgospel.org, not from the Play Store.",
    button: "Download for Android",
    steps: ["Download the file, then open it.", "If your phone asks, allow installs from your browser.", "Tap “Install”."],
  },
  soon: {
    status: "App coming soon",
    text: "The Android app is on its way. Until then, install the web version: it opens like an app.",
    button: "Open the web version",
    steps: ["Open app.rapgospel.org in Chrome.", "Tap the ⋮ menu at the top right.", "Tap “Add to Home screen”, then “Install”."],
  },
  apple: {
    status: "No App Store needed",
    text: "On iPhone and iPad, Rap Gospel installs from Safari.",
    button: "Open app.rapgospel.org",
    steps: ["Open app.rapgospel.org in Safari.", "Tap the Share button. If you do not see it, tap “•••” first.", "Choose “Add to Home Screen”, then “Add”."],
  },
};

export function AppPage({ appleFirst }: { appleFirst: boolean }) {
  const { locale } = usePreferences();
  const c = locale === "fr" ? FR : EN;
  const android = { name: "Android", href: ANDROID_APK || WEB_APP, ...(ANDROID_APK ? c.apk : c.soon) };
  const apple = { name: "iPhone", href: WEB_APP, ...c.apple };

  return (
    <>
      <NavbarSection />
      <div className="lp">
        <main>
          <section className="sub">
            <span className="echo" aria-hidden="true">App</span>
            <div className="wrap">
              <span className="kick mono">{c.kick}</span>
              <h1 className="disp">{c.title}</h1>
              <p className="lead">{c.lead}</p>
            </div>
          </section>

          <section className="sec">
            <div className="wrap phones">
              {(appleFirst ? [apple, android] : [android, apple]).map((phone, i) => (
                <article key={phone.name} className="card">
                  <p className="mono lime">{phone.status}</p>
                  <h2 className="disp">{phone.name}</h2>
                  <p className="about">{phone.text}</p>
                  <ol>{phone.steps.map((step) => <li key={step}>{step}</li>)}</ol>
                  <a className={i === 0 ? "pill pill-lime" : "pill pill-out"} href={phone.href}>{phone.button}</a>
                </article>
              ))}
            </div>
          </section>
        </main>
        <LpFooter />
      </div>
    </>
  );
}
