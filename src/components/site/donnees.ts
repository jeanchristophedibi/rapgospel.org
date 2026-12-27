import { unstable_cache } from "next/cache";
import { getPublicJson, listOf, type Json } from "@/lib/catalog";
import { mapArtistListItem } from "@/lib/api/artists";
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
  const nom = texte(a.full_name) || texte(a.username);
  // Un artiste sans compte n'a pas de nom d'utilisateur : même adresse que dans le plan du site.
  return { id: nom && mapArtistListItem(a).username, nom, ville: texte(a.city), pays: texte(a.country), photo: image(a.avatar_url), bio: texte(a.bio), titres: Number(a.tracks_count) || 0 };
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

/**
 * Les invités de chaque titre. L'API ne donne les crédits que sur la page d'un titre, pas dans les listes :
 * on lit donc chaque titre, huit à la fois, et on garde le résultat un quart d'heure.
 * À retirer le jour où `/tracks` donne les crédits dans la liste.
 */
const creditsParTitre = unstable_cache(async (slugs: string[]): Promise<Record<string, unknown>> => {
  const lus: Record<string, unknown> = {};
  const file = slugs.slice(0, 800);
  await Promise.all(Array.from({ length: 8 }, async () => {
    for (let slug = file.shift(); slug; slug = file.shift()) {
      try {
        const credits = (((await getPublicJson(`/tracks/${encodeURIComponent(slug)}`)).data as Json | null)?.track as Json | undefined)?.credits;
        if (Array.isArray(credits) && credits.length) lus[slug] = credits;
      } catch { /* ce titre reste sans invités */ }
    }
  }));
  return lus;
}, ["site-credits"], { revalidate: 900 });

export const tousLesTitres = async () => {
  const bruts = (await tout("/tracks")) as Json[];
  const sans = bruts.filter((t) => typeof t?.slug === "string" && !(Array.isArray(t.credits) && t.credits.length)).map((t) => t.slug as string).sort();
  const credits = sans.length ? await creditsParTitre(sans) : {};
  return bruts.map((t) => versTitre(credits[t?.slug as string] ? { ...t, credits: credits[t.slug as string] } : t)).filter((t) => t.slug).sort((a, b) => b.date.localeCompare(a.date));
};
/** Remet les invités sur des titres lus dans une autre liste (un disque, la fiche d'un artiste), à partir de la liste complète. */
async function avecInvites(titres: Titre[]): Promise<Titre[]> {
  if (!titres.length || titres.every((t) => t.invites.length)) return titres;
  const connus = new Map((await tousLesTitres()).map((t) => [t.slug, t.invites]));
  return titres.map((t) => (t.invites.length ? t : { ...t, invites: connus.get(t.slug) ?? [] }));
}
export const tousLesArtistes = async () => (await tout("/artists")).map(versArtiste).filter((a) => a.id);

/** Les chiffres de la scène, calculés sur les titres lus. */
export function chiffres(titres: Titre[], artistes: Artiste[]) {
  const parAn: Record<string, number> = {};
  for (const t of titres) if (t.date) parAn[t.date.slice(0, 4)] = (parAn[t.date.slice(0, 4)] || 0) + 1;
  return { titres: titres.length, artistes: artistes.length, avecInvite: titres.filter((t) => t.invites.length).length, secondes: titres.reduce((s, t) => s + t.secondes, 0), parAn: Object.entries(parAn).sort((a, b) => b[0].localeCompare(a[0])) };
}

export type Sortie = { slug: string; titre: string; genre: string; date: string; artiste: string; nom: string; photo: string; nombre: number };
export function versSortie(v: unknown): Sortie {
  const s = (v && typeof v === "object" ? v : {}) as Json;
  const a = versArtiste(s.user);
  return { slug: texte(s.slug), titre: texte(s.title), genre: texte(s.kind) || "album", date: texte(s.release_date) || texte(s.created_at).slice(0, 10), artiste: a.id, nom: a.nom, photo: a.photo, nombre: Number(s.tracks_count) || 0 };
}
export const toutesLesSorties = async () => (await tout("/releases")).map(versSortie).filter((s) => s.slug).sort((a, b) => b.date.localeCompare(a.date));

/** Une sortie et ses titres, dans l'ordre du disque. `null` si elle n'existe pas (404), `undefined` si l'API ne répond pas. */
export async function lireSortie(slug: string, ou: "releases" | "albums" = "releases") {
  const { status, data } = await getPublicJson(`/${ou}/${encodeURIComponent(slug)}`);
  if (status === 404) return null;
  if (!data) return undefined;
  return { sortie: versSortie(data.playlist ?? data.data ?? data), titres: await avecInvites((Array.isArray(data.tracks) ? data.tracks : []).map(versTitre)) };
}

export type Lien = { nom: string; url: string };
/** La fiche d'un artiste : lui, ses titres, ses sorties, les titres où il est invité, ses liens. */
export async function lireArtiste(id: string) {
  const { status, data } = await getPublicJson(`/artists/${encodeURIComponent(id)}`);
  if (status === 404) return null;
  if (!data) return undefined;
  const liste = (v: unknown) => (Array.isArray(v) ? v : []);
  const liens: Lien[] = liste(data.platform_links).flatMap((l) => { const o = l as Json; const url = texte(o.url); return /^https:\/\//.test(url) ? [{ nom: texte(o.label) || texte(o.platform) || "Lien", url }] : []; });
  return {
    artiste: versArtiste(data.artist ?? data),
    titres: (await avecInvites(liste(data.tracks).map(versTitre))).sort((a, b) => b.date.localeCompare(a.date)),
    sorties: liste(data.releases).map(versSortie),
    invite: await avecInvites(liste(data.credited_tracks).map(versTitre)),
    membres: liste(data.members).map((m) => texte((m as Json).name)).filter(Boolean),
    liens,
  };
}

/** Un titre, avec ce que seule sa fiche donne : le mot de l'artiste et les adresses où l'écouter. */
export async function lireTitre(slug: string) {
  const { status, data } = await getPublicJson(`/tracks/${encodeURIComponent(slug)}`);
  if (status === 404) return null;
  if (!data) return undefined;
  const brut = (data.track ?? data.data ?? data) as Json;
  const liens = (Array.isArray(brut.external_links) ? (brut.external_links as Json[]) : []);
  const adresse = (p: string) => { const u = texte(liens.find((l) => texte(l.platform) === p)?.url); return /^https:\/\//.test(u) ? u : ""; };
  return { titre: versTitre(brut), mot: texte(brut.description), youtube: adresse("youtube"), spotify: adresse("spotify") || texte((brut.spotify as Json | null)?.url), autres: (Array.isArray(data.related_tracks) ? data.related_tracks : []).map(versTitre) };
}
