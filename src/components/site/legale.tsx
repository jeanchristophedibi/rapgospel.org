import type { ReactNode } from "react";
import { langue } from "./langue";
import { Tete } from "./tete";

type Partie = { heading: string; content: string | string[]; /** Montré sous le texte. */ action?: ReactNode };

/** Une page légale (confidentialité, conditions, cookies) dans le nouveau site. Chaque page donne son texte dans les deux langues. */
export async function Legale({ title, lastUpdated, intro, sections }: { title: string; lastUpdated: string; intro?: string; sections: Partie[] }) {
  const { t } = await langue();
  return (
    <>
      <Tete titre={title} phrase={`${t("Dernière mise à jour")} : ${lastUpdated}`} />
      <section className="band legale">
        {intro ? <p className="intro">{intro}</p> : null}
        {sections.map((s) => (
          <div key={s.heading}>
            <h2>{s.heading}</h2>
            {Array.isArray(s.content) ? <ul>{s.content.map((x) => <li key={x}>{x}</li>)}</ul> : <p>{s.content}</p>}
            {s.action}
          </div>
        ))}
      </section>
    </>
  );
}
