const simple = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const tiret = (s: string) => simple(s).trim().replace(/[\s-]+/g, "-");

type Cherche = { titre: string; nom: string; invites: { nom: string }[]; genres: string[] };
/** Un morceau du titre, de l'artiste ou d'un invité ; un genre seulement en entier, sinon « rap » trouverait tout. */
export function correspond(x: Cherche, q: string): boolean {
  const m = simple(q.trim());
  return !m || simple(`${x.titre} ${x.nom} ${x.invites.map((i) => i.nom).join(" ")}`).includes(m) || x.genres.some((g) => tiret(g) === tiret(q));
}
/** Le mot d'une adresse : `?q=`, ou `?tag=` pour les anciens liens de genre. */
export const motDe = (p: { get: (nom: string) => string | null }) => p.get("q") ?? p.get("tag")?.replace(/-/g, " ") ?? "";
