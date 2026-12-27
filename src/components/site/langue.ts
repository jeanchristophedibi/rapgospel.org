import { serverLocale } from "@/lib/server-locale";
import { traducteur } from "./texte";

/** Dans un composant serveur : la langue du visiteur et de quoi traduire. */
export async function langue() {
  const locale = await serverLocale();
  return { locale, t: traducteur(locale) };
}
