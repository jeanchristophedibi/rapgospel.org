import type { CSSProperties } from "react";
import { lightPhoto } from "@/lib/image-hosts";

/** La photo d'un artiste, ou son initiale s'il n'en a pas. `sizes` : la largeur qu'elle prend, sauf pour les petites rondes. */
export function Photo({ src, nom, sizes, style }: { src?: string; nom: string; sizes?: string; style?: CSSProperties }) {
  // eslint-disable-next-line @next/next/no-img-element
  return src ? <img {...lightPhoto(src, sizes)} alt="" loading="lazy" style={style} /> : <span className="rien g" aria-hidden="true">{(nom || "?")[0]}</span>;
}

/** Le vinyle rond des listes, avec la photo de l'artiste au centre. */
export const Disque = ({ src, nom }: { src?: string; nom: string }) => <span className="disc"><Photo src={src} nom={nom} /></span>;

/** Le bonhomme, dans une de ses six poses. */
export function Bonhomme({ pose, className }: { pose: "pointe" | "montre" | "danse" | "pouce" | "perdu" | "joie"; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img className={className} src={`/site/perso-${pose}.webp`} alt="" width={1341} height={2400} loading="lazy" />;
}
