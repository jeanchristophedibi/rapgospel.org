import { NextResponse } from "next/server";
import { SUJETS, fautes } from "@/components/site/contact-regles";
import { clientIp, isSameOrigin } from "@/lib/request-guard";

/**
 * Reçoit un message du formulaire de contact, le revérifie, puis le remet à l'adresse RAPGOSPEL_CONTACT_URL (variable du serveur, jamais publique).
 * Tant que cette variable n'est pas posée, rien ne part et la page ne montre pas le formulaire.
 */
const PAR_HEURE = 3;
const vus = new Map<string, number[]>(); // mémoire du processus : une limite simple, remise à zéro au redémarrage

export async function POST(request: Request) {
  const vers = process.env.RAPGOSPEL_CONTACT_URL;
  if (!vers) return NextResponse.json({ message: "Envoi non branché." }, { status: 503 });
  if (!isSameOrigin(request)) return NextResponse.json({ message: "Refusé." }, { status: 403 });
  const brut = await request.text();
  if (brut.length > 8000) return NextResponse.json({ message: "Trop long." }, { status: 413 });
  let v: Record<string, unknown>;
  try { v = JSON.parse(brut); } catch { return NextResponse.json({ message: "Illisible." }, { status: 400 }); }
  const mot = (k: string, max: number) => (typeof v[k] === "string" ? (v[k] as string).trim().slice(0, max) : "");
  const nom = mot("nom", 80), mail = mot("mail", 120), message = mot("message", 2000), sujet = mot("sujet", 40);
  // Le champ caché rempli, ou un envoi en moins de trois secondes : un robot. Il reçoit la même réponse qu'un envoi réussi, et rien ne part.
  if (mot("site", 200) || !(Number(v.attente) >= 3000)) return NextResponse.json({ ok: true });
  if (Object.keys(fautes(nom, mail, message)).length || !SUJETS.includes(sujet)) return NextResponse.json({ message: "Message refusé." }, { status: 422 });
  const ip = clientIp(request) || "?", maintenant = Date.now();
  const recents = (vus.get(ip) ?? []).filter((d) => maintenant - d < 3600_000);
  if (recents.length >= PAR_HEURE) return NextResponse.json({ message: "Trop de messages." }, { status: 429 });
  try {
    const r = await fetch(vers, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ nom, mail, sujet, message, origine: "rapgospel.org/contact" }), signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw new Error(String(r.status));
  } catch {
    return NextResponse.json({ message: "Le message n'est pas parti." }, { status: 502 });
  }
  vus.set(ip, [...recents, maintenant]);
  if (vus.size > 5000) vus.clear();
  return NextResponse.json({ ok: true });
}
