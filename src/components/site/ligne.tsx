import Link from "next/link";
import type { Locale } from "@/lib/preferences";
import type { Titre } from "./donnees";
import { Disque } from "./images";
import { minutes, moisCourt, type T } from "./texte";

const avec = (x: Titre, t: T) => (x.invites.length ? ` ${t("avec")} ${x.invites.map((i) => i.nom).join(", ")}` : "");

/** Une ligne de titre. `seul` : sur la fiche d'un artiste, on ne répète pas son nom. */
export function Ligne({ x, t, locale, seul = false }: { x: Titre; t: T; locale: Locale; seul?: boolean }) {
  const quand = x.date ? moisCourt(locale, x.date) : "";
  return (
    <Link className="l" href={`/tracks/${x.slug}`}>
      <Disque src={x.photo} nom={x.nom} />
      <span><b>{x.titre}</b><small>{seul ? (x.invites.length ? `${t("Avec")} ${x.invites.map((i) => i.nom).join(", ")}` : x.sortie || "Single") : x.nom + avec(x, t)}</small></span>
      <small className="m">{seul ? (x.sortie && x.invites.length ? x.sortie : "") : x.sortie || "Single"}</small>
      <time>{[quand, x.secondes ? minutes(x.secondes) : ""].filter(Boolean).join(" · ")}</time>
    </Link>
  );
}
