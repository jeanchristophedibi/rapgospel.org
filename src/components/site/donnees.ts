import { getPublicJson, listOf, type Json } from "@/lib/catalog";
import { mapTrackCredits } from "@/lib/api/track-credits";

/** Ce que le nouveau site lit dans le catalogue public. Toujours la photo de l'artiste, jamais la pochette d'une plateforme. */
export type Artiste = { id: string; nom: string; ville: string; pays: string; photo: string; bio: string; titres: number };
export type Titre = { slug: string; titre: string; artiste: string; nom: string; photo: string; date: string; secondes: number; invites: { nom: string; id: string }[]; sortie: string; youtube: boolean; spotify: boolean; entier: boolean };

const texte = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const image = (v: unknown) => {
  const o = (v && typeof v === "object" ? v : {}) as Json;
  return texte(o.medium) || texte(o.large) || texte(o.small);
};

export function versArtiste(v: unknown): Artiste {
  const a = (v && typeof v === "object" ? v : {}) as Json;
  return { id: texte(a.username), nom: texte(a.full_name) || texte(a.username), ville: texte(a.city), pays: texte(a.country), photo: image(a.avatar_url), bio: texte(a.bio), titres: Number(a.tracks_count) || 0 };
}

export function versTitre(v: unknown): Titre {
  const t = (v && typeof v === "object" ? v : {}) as Json;
  const a = versArtiste(t.user);
  const liens = Array.isArray(t.external_links) ? (t.external_links as Json[]) : [];
  const a2 = (p: string) => liens.some((l) => texte(l.platform) === p);
  return {
    slug: texte(t.slug), titre: texte(t.title), artiste: a.id, nom: a.nom, photo: a.photo,
    date: texte(t.release_date) || texte(t.created_at).slice(0, 10), secondes: Number(t.duration) || 0,
    invites: mapTrackCredits(t.credits).filter((c) => /feat/i.test(c.role)).map((c) => ({ nom: c.name, id: c.username })),
    sortie: texte(t.release_title), youtube: a2("youtube"), spotify: a2("spotify") || Boolean(t.spotify), entier: texte(t.source) === "hosted",
  };
}

/** Toutes les pages d'une liste du catalogue (cent par page, dix pages au plus). */
async function tout(chemin: string): Promise<unknown[]> {
  const sep = chemin.includes("?") ? "&" : "?";
  const premiere = await getPublicJson(`${chemin}${sep}per_page=100&page=1`);
  const liste = listOf(premiere.data);
  const pages = Math.min(10, Number((premiere.data?.meta as Json | undefined)?.last_page) || 1);
  for (let p = 2; p <= pages; p++) liste.push(...listOf((await getPublicJson(`${chemin}${sep}per_page=100&page=${p}`)).data));
  return liste;
}

export const tousLesTitres = async () => (await tout("/tracks")).map(versTitre).filter((t) => t.slug).sort((a, b) => b.date.localeCompare(a.date));
export const tousLesArtistes = async () => (await tout("/artists")).map(versArtiste).filter((a) => a.id);

/** Les chiffres de la scène, calculés sur les titres lus. */
export function chiffres(titres: Titre[], artistes: Artiste[]) {
  const parAn: Record<string, number> = {};
  for (const t of titres) if (t.date) parAn[t.date.slice(0, 4)] = (parAn[t.date.slice(0, 4)] || 0) + 1;
  return { titres: titres.length, artistes: artistes.length, avecInvite: titres.filter((t) => t.invites.length).length, secondes: titres.reduce((s, t) => s + t.secondes, 0), parAn: Object.entries(parAn).sort((a, b) => b[0].localeCompare(a[0])) };
}
