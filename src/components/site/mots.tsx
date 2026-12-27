import type { CSSProperties } from "react";

/** Coupe un texte en mots, pour les faire entrer l'un après l'autre (classe `mo` pour un titre, `lu` pour une citation). Sans mouvement, c'est du texte ordinaire. */
export function Mots({ texte, k = "mo", marque = false }: { texte: string; k?: string; marque?: boolean }) {
  const parts = texte.split(/( +)/);
  const dernier = parts.reduce((d, p, i) => (p.trim() ? i : d), -1);
  let i = 0;
  return (
    <>
      {parts.map((p, n) => (p.trim() ? <span key={n} className={marque && n === dernier ? `${k} hl` : k} style={{ "--i": i++ } as CSSProperties}>{p}</span> : p))}
    </>
  );
}

/** Le grand mot en contour derrière un en-tête noir. */
export function Echo({ mot }: { mot: string }) {
  return <span className="ew" aria-hidden="true"><span className="echo">{mot}</span></span>;
}
