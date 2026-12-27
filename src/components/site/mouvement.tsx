"use client";

import { useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/** Compte de zéro jusqu'au chiffre affiché. */
function compte(b: Element) {
  const x = b.firstChild as Text | null;
  if (!x || x.nodeType !== 3 || !/^\d+$/.test(x.data)) return;
  const v = +x.data, t0 = performance.now();
  (function pas(t: number) {
    const k = Math.min(1, Math.max(0, (t - t0) / 1000));
    x.data = String(Math.round(v * (1 - (1 - k) ** 3)));
    if (k < 1 && x.isConnected) requestAnimationFrame(pas);
  })(t0);
}

/**
 * Prépare les entrées de la page affichée : blocs qui montent en arrivant à l'écran, barres qui poussent, chiffres qui comptent.
 * À la première visite, ce qui est déjà à l'écran quand le code arrive n'est pas caché pour être rejoué : seul le titre et les portraits
 * s'animent, dès le premier affichage (la classe `mv` est posée par la page elle-même).
 * Rien ne bouge si l'appareil demande moins d'animations : la classe `mv` n'est alors pas posée et tout s'affiche directement.
 */
export function Mouvement() {
  const chemin = usePathname();
  const premiere = useRef(true);
  useLayoutEffect(() => {
    const arrive = premiere.current;
    premiere.current = false;
    const vu = (e: Element) => arrive && e.getBoundingClientRect().top < innerHeight;
    const s = document.documentElement, vue = document.getElementById("vue");
    const bouge = !matchMedia("(prefers-reduced-motion:reduce)").matches && "IntersectionObserver" in window;
    s.classList.toggle("mv", bouge);
    const hauteur = () => s.style.setProperty("--hh", `${document.querySelector<HTMLElement>(".rg header")?.offsetHeight ?? 66}px`);
    hauteur();
    addEventListener("resize", hauteur);
    if (!bouge || !vue) return () => removeEventListener("resize", hauteur);
    const oeil = new IntersectionObserver((l) => l.forEach((o) => {
      if (!o.isIntersecting) return;
      oeil.unobserve(o.target);
      o.target.classList.add("vu");
      if (o.target.matches(".faits b")) compte(o.target);
    }), { rootMargin: "0px 0px -6% 0px" });
    const bandes = [...vue.querySelectorAll<HTMLElement>(".band")], tete = bandes.shift();
    if (tete && !arrive) {
      tete.dataset.t = "";
      [...tete.children].forEach((c, i) => (c as HTMLElement).style.setProperty("--i", String(i)));
      tete.querySelectorAll<HTMLElement>(".ft>div:last-child>*").forEach((c, i) => c.style.setProperty("--i", String(i + 1)));
    }
    for (const b of bandes)
      [...b.children].forEach((c, i) => {
        if (c.tagName === "STYLE" || c.matches(".ew")) return;
        const k = c.children.length;
        const grille = k > 1 && k < 13 && /grid|flex/.test(getComputedStyle(c).display) && !c.matches(".hist,.an,.l,.t,.mois,.fl,.liens,.filtres,.pro,.alh,table,a,p,h2,h3");
        (grille ? [...c.children] : [c]).forEach((x, j) => {
          const e = x as HTMLElement;
          if (vu(e)) return;
          e.dataset.r = "";
          e.style.setProperty("--d", `${grille ? Math.min(j, 5) * 75 : b.matches(".deux") ? i * 110 : 0}ms`);
          oeil.observe(e);
        });
      });
    vue.querySelectorAll<HTMLElement>(".an i,.mois i,.ec i[style*=width]").forEach((x) => {
      if (!x.closest("[data-r]") || !x.parentElement?.parentElement) return;
      x.dataset.b = "";
      x.style.setProperty("--i", String([...x.parentElement.parentElement.children].indexOf(x.parentElement)));
    });
    const scene = CSS.supports("animation-timeline:view()");
    vue.querySelectorAll(".faits b").forEach((b) => { if (!vu(b) && !(scene && b.closest(".scn"))) oeil.observe(b); });
    return () => { oeil.disconnect(); removeEventListener("resize", hauteur); };
  }, [chemin]);
  return null;
}
