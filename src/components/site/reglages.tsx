"use client";

import { usePreferences } from "@/components/ui/preferences-provider";
import { traduit } from "./texte";

const calme = () => matchMedia("(prefers-reduced-motion:reduce)").matches;

/** Change de langue ou de thème comme on arrache une feuille : l'ancienne page se déchire en haut et tombe, la nouvelle est dessous. */
function dechire(change: () => void | Promise<void>) {
  const s = document.documentElement;
  if (calme() || !document.startViewTransition) return void change();
  let p = "";
  for (let x = 0; x <= 100; x += 2.5) p += `${x}% ${Math.round(4 + Math.random() * 20)}px,`;
  s.style.setProperty("--dech", `polygon(${p}100% 100%,0 100%)`);
  const b = document.createElement("div");
  b.id = "dech";
  document.querySelector(".rg")?.append(b);
  s.classList.add("vt-d");
  document.startViewTransition(async () => { b.remove(); await change(); }).finished.finally(() => s.classList.remove("vt-d"));
}

/** Les deux boutons langue et thème. `court` : ronds de l'en-tête. `long` : liens du pied de page. */
export function Reglages({ forme }: { forme: "court" | "long" }) {
  const { locale, setLocale, theme, setTheme } = usePreferences();
  const sombre = theme === "dark";
  const langue = () =>
    dechire(() => {
      const vers = locale === "en" ? "fr" : "en";
      setLocale(vers);
      // La page revient du serveur dans la nouvelle langue : on attend qu'elle soit là pour montrer le dessous.
      return new Promise<void>((fini) => {
        const o = new MutationObserver(() => { if (document.documentElement.lang === vers) { o.disconnect(); fini(); } });
        o.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
        setTimeout(() => { o.disconnect(); fini(); }, 1500);
      });
    });
  const lumiere = () =>
    dechire(() => {
      document.documentElement.classList.toggle("dark", !sombre);
      setTheme(sombre ? "light" : "dark");
    });
  const nomLangue = locale === "en" ? "Passer le site en français" : "Switch the site to English";
  const nomTheme = traduit(locale, sombre ? "Thème clair" : "Thème sombre");
  if (forme === "court")
    return (
      <span className="reg">
        <button type="button" onClick={langue} aria-label={nomLangue}>{locale === "en" ? "FR" : "EN"}</button>
        <button type="button" className="th" onClick={lumiere} aria-label={nomTheme} aria-pressed={sombre}><i /></button>
      </span>
    );
  return (
    <span style={{ display: "contents" }}>
      <button type="button" onClick={langue} aria-label={nomLangue}>{locale === "en" ? "Français" : "English"}</button>
      <button type="button" onClick={lumiere} aria-pressed={sombre}>{nomTheme}</button>
    </span>
  );
}
