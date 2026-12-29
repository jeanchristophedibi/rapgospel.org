import type { Locale } from "@/lib/preferences";
import { EN, RX } from "./en";
import { EN_PLUS, RX_PLUS } from "./en-plus";

/** Les textes sont écrits en français dans le code. En anglais, on cherche le texte exact, puis les modèles (nombres, noms). Sans traduction, le français reste. */
export function traduit(locale: Locale, fr: string): string {
  if (locale !== "en") return fr;
  const cle = fr.replace(/\u00a0/g, " ").trim();
  const exact = EN_PLUS[cle] ?? EN[cle] ?? EN["@" + cle];
  if (exact !== undefined) return exact;
  for (const [modele, vers] of [...RX, ...RX_PLUS]) if (modele.test(cle)) return typeof vers === "string" ? cle.replace(modele, vers) : cle.replace(modele, vers as (...p: string[]) => string);
  return fr;
}

export type T = (fr: string) => string;
export const traducteur = (locale: Locale): T => (fr) => traduit(locale, fr);

const MOIS = { fr: ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"], en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"] };
/** « 21 décembre 2026 » ou « 21 December 2026 », à partir de « 2026-12-21 » ; le mois ou l'année seuls quand la date ne dit que cela. */
export function jour(locale: Locale, date: string): string {
  const [a, m, j] = date.slice(0, 10).split("-").map(Number);
  return [j, m && MOIS[locale][m - 1], a].filter(Boolean).join(" ");
}
/** « 2:51 ». */
export const minutes = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`;
/** « 2 h 39 » ou « 33 min ». */
export const duree = (s: number) => (s >= 3600 ? `${Math.floor(s / 3600)}\u00a0h ${String(Math.round((s % 3600) / 60)).padStart(2, "0")}` : `${Math.round(s / 60)} min`);

const COURTS = { fr: ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."], en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] };
/** « déc. 2026 » ou « Dec 2026 », pour les listes. */
export function moisCourt(locale: Locale, date: string): string {
  const [a, m] = date.slice(0, 7).split("-").map(Number);
  return [m && COURTS[locale][m - 1], a].filter(Boolean).join(" ");
}
