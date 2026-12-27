/** Les règles du formulaire de contact, partagées par la page et par le serveur. */
export const SUJETS = ["Général", "Soutien aux artistes", "Événements", "Presse", "Autre"];
const MAIL = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/;
export type Fautes = { nom?: string; mail?: string; message?: string; tout?: string };

/** Ce qui ne va pas dans un message, champ par champ. Le serveur refait les mêmes vérifications (app/(site)/contact/envoyer/route.ts). */
export function fautes(nom: string, mail: string, message: string): Fautes {
  const f: Fautes = {};
  if (nom.trim().length < 2) f.nom = "Écris ton nom.";
  if (!MAIL.test(mail.trim())) f.mail = "Écris une adresse e-mail valide.";
  if (message.trim().length < 10) f.message = "Écris ton message, dix caractères au moins.";
  else if ((message.match(/https?:\/\/|www\./gi) || []).length > 2) f.message = "Pas plus de deux liens dans le message.";
  return f;
}
