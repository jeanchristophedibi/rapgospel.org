"use client";

import { useEffect, useRef, useState } from "react";

/** Une liste de choix dans notre style, à la place de celle du système. Clavier : flèches, Entrée, Échap. */
export function Choix({ nom, options, valeur, change }: { nom: string; options: [string, string][]; valeur: string; change: (v: string) => void }) {
  const [ouvert, setOuvert] = useState(false);
  const boite = useRef<HTMLDivElement>(null), liste = useRef<HTMLUListElement>(null), bouton = useRef<HTMLButtonElement>(null);
  const ici = Math.max(0, options.findIndex(([v]) => v === valeur));
  useEffect(() => {
    if (!ouvert) return;
    (liste.current?.children[ici] as HTMLElement | undefined)?.focus();
    const dehors = (e: PointerEvent) => { if (!boite.current?.contains(e.target as Node)) setOuvert(false); };
    addEventListener("pointerdown", dehors);
    return () => removeEventListener("pointerdown", dehors);
  }, [ouvert, ici]);
  const prend = (i: number) => { change(options[i][0]); setOuvert(false); bouton.current?.focus(); };
  const touche = (e: React.KeyboardEvent) => {
    const c = [...(liste.current?.children ?? [])] as HTMLElement[], i = c.indexOf(document.activeElement as HTMLElement);
    const va = (n: number) => { e.preventDefault(); c[Math.max(0, Math.min(c.length - 1, n))]?.focus(); };
    if (e.key === "ArrowDown") va(i + 1);
    else if (e.key === "ArrowUp") va(i - 1);
    else if (e.key === "Home") va(0);
    else if (e.key === "End") va(c.length - 1);
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); if (i >= 0) prend(i); }
    else if (e.key === "Escape") { setOuvert(false); bouton.current?.focus(); }
    else if (e.key === "Tab") setOuvert(false);
  };
  return (
    <div className="sel" ref={boite}>
      <button ref={bouton} type="button" aria-haspopup="listbox" aria-expanded={ouvert} aria-label={`${nom} : ${options[ici]?.[1] ?? ""}`} onClick={() => setOuvert(!ouvert)} onKeyDown={(e) => { if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); setOuvert(true); } }}>{options[ici]?.[1]}</button>
      <ul ref={liste} role="listbox" aria-label={nom} hidden={!ouvert} onKeyDown={touche}>
        {options.map(([v, l], i) => <li key={v} role="option" tabIndex={-1} aria-selected={i === ici} onClick={() => prend(i)}>{l}</li>)}
      </ul>
    </div>
  );
}
