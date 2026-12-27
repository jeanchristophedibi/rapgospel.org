import type { ReactNode } from "react";
import type { T } from "./texte";

/** Une fonction montrée par un petit écran dessiné, un titre et une phrase. */
export function Vitrine({ ecran, titre, phrase }: { ecran: ReactNode; titre: string; phrase: string }) {
  return <article>{ecran}<h3>{titre}</h3><p>{phrase}</p></article>;
}

/** Des colonnes de courtes définitions : un mot en gras, puis ce qu'il veut dire. */
export function Grille({ colonnes, t }: { colonnes: [string, [string, string][]][]; t: T }) {
  return (
    <div className="gr">
      {colonnes.map(([titre, lignes]) => (
        <div key={titre}><h3>{t(titre)}</h3><ul>{lignes.map(([a, b]) => <li key={a}><b>{t(a)}</b><span>{t(b)}</span></li>)}</ul></div>
      ))}
    </div>
  );
}
