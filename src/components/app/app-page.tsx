"use client";

import { NavbarSection } from "@/components/sections/navbar-section";
import { LpFooter } from "@/components/landing/lp-footer";
import { usePreferences } from "@/components/ui/preferences-provider";
import "@/components/landing/landing.css";

const WEB_APP = "https://app.rapgospel.org";
// The signed APK, a GitHub release of this repository. A new version: publish its release, then change this address.
const ANDROID_APK = "https://github.com/jeanchristophedibi/rapgospel.org/releases/download/app-0.1.0/rapgospel-0.1.0.apk";

const FR = {
  kick: "L’app",
  title: "Rap Gospel dans ta poche.",
  lead: "Les titres, les artistes et ton verset du jour, à un geste de ton écran d’accueil.",
  android: {
    status: "Application Android",
    text: "Un fichier à installer toi-même, sans passer par le Play Store. Android 7 ou plus récent, 51 Mo.",
    button: "Télécharger pour Android",
    steps: ["Télécharge le fichier, puis ouvre-le.", "Si ton téléphone le demande, autorise l’installation depuis ton navigateur.", "Touche «\u00a0Installer\u00a0»."],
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
  android: {
    status: "Android app",
    text: "A file you install yourself, no Play Store needed. Android 7 or later, 51 MB.",
    button: "Download for Android",
    steps: ["Download the file, then open it.", "If your phone asks, allow installs from your browser.", "Tap “Install”."],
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
  const android = { name: "Android", href: ANDROID_APK, ...c.android };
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
