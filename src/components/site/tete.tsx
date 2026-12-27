import type { ReactNode } from "react";
import { Echo, Mots } from "./mots";

/** L'en-tête noir d'une page : grand mot en contour, titre mot à mot, une phrase, puis ce qu'on y ajoute (filtres, chiffres). */
export function Tete({ titre, phrase, echo, children }: { titre: string; phrase?: string; echo?: string; children?: ReactNode }) {
  return (
    <section className="band nuit tete">
      {echo ? <Echo mot={echo} /> : null}
      <h1><Mots texte={titre} /></h1>
      {phrase ? <p>{phrase}</p> : null}
      {children}
    </section>
  );
}
