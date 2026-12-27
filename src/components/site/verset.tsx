"use client";

import { useRef, useState } from "react";
import { Mots } from "./mots";

/** Le verset du jour : le numéro d'abord, puis le texte, quand le visiteur touche le bouton. */
export function Verset({ texte, reference, numero, theme, pret, reveler }: { texte: string; reference: string; numero: string; theme?: string; pret: string; reveler: string }) {
  const [ouvert, setOuvert] = useState(false);
  const scene = useRef<HTMLDivElement>(null), mots = useRef<HTMLQuoteElement>(null);
  const ouvre = () => {
    setOuvert(true);
    requestAnimationFrame(() => {
      mots.current?.focus({ preventScroll: true });
      scene.current?.querySelector(".orbit")?.scrollIntoView({ block: "center", behavior: document.documentElement.classList.contains("mv") ? "smooth" : "auto" });
    });
  };
  return (
    <div className={ouvert ? "stage ouvert" : "stage"} ref={scene}>
      <div className="orbit">
        <svg viewBox="0 0 560 560" fill="none" aria-hidden="true"><ellipse cx="280" cy="280" rx="250" ry="195" transform="rotate(-24 280 280)" stroke="#fff6" /><ellipse cx="280" cy="280" rx="235" ry="160" transform="rotate(32 280 280)" stroke="#fff6" /><circle cx="120" cy="120" r="7" fill="#a6f01e" /><path d="M452 452c0-14 8-22 22-22-14 0-22-8-22-22 0 14-8 22-22 22 14 0 22 8 22 22z" fill="#a6f01e" /></svg>
        <div className="num g"><span>{numero}</span></div>
        <figure hidden={!ouvert}>
          <blockquote className="g" tabIndex={-1} ref={mots}><Mots texte={`« ${texte} »`} k="mv2" /></blockquote>
          <figcaption>{reference}{theme ? <span style={{ fontWeight: 500, marginLeft: 10, color: "var(--doux)" }}>{theme}</span> : null}</figcaption>
        </figure>
      </div>
      <div className="ask" inert={ouvert}><div><p>{pret}</p><button type="button" className="btn" onClick={ouvre}>{reveler}</button></div></div>
    </div>
  );
}
