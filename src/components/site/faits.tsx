import type { chiffres } from "./donnees";
import { duree, type T } from "./texte";

/** Les quatre chiffres de la scène. Tant qu'aucun invité n'est crédité, le nombre de projets prend sa place : on ne montre jamais un zéro. */
export function Faits({ c, projets, t }: { c: ReturnType<typeof chiffres>; projets: number; t: T }) {
  return (
    <div className="faits">
      <div><b>{c.titres}</b>{t("titres répertoriés")}</div>
      <div><b>{c.artistes}</b>{t("artistes et groupes")}</div>
      {c.avecInvite ? <div><b>{c.avecInvite}</b>{t("titres avec un invité")}</div> : projets ? <div><b>{projets}</b>{t("albums et EP")}</div> : null}
      <div><b className="d">{duree(c.secondes)}</b>{t("de musique, durées connues")}</div>
    </div>
  );
}
