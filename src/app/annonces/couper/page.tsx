import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getApiBaseUrl, listenerFetch } from "@/lib/api-base-url";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Annonces d’un artiste", robots: { index: false, follow: false } };

type Query = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : "");

/** The link at the bottom of an announcement e-mail. Muting waits for the button: mail scanners open links on their own. */
async function mute(form: FormData) {
  "use server";
  const pair = { u: String(form.get("u") ?? ""), a: String(form.get("a") ?? ""), t: String(form.get("t") ?? "") };
  const base = getApiBaseUrl();
  const response = base
    ? await listenerFetch(`${base}/announcements/unsubscribe`, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(pair), cache: "no-store" }).catch(() => null)
    : null;
  const done = response?.ok ? ((await response.json()) as { artist?: string }) : null;
  redirect(done ? `/annonces/couper?fait=1&artiste=${encodeURIComponent(done.artist ?? "")}` : "/annonces/couper?erreur=1");
}

export default async function Page({ searchParams }: { searchParams: Promise<Query> }) {
  const q = await searchParams;
  const [u, a, t] = [one(q.u), one(q.a), one(q.t)];
  let body;
  if (q.fait) {
    body = <><h1 className="text-3xl font-black">C’est fait</h1><p className="mt-3 text-stone-400">Tu ne recevras plus les annonces de {one(q.artiste).slice(0, 80) || "cet artiste"}. Tu restes abonné à sa page, et tu peux les réactiver dans ton espace, rubrique « Annonces des artistes ».</p></>;
  } else if (q.erreur || !/^\d+$/.test(u) || !/^\d+$/.test(a) || !/^[0-9a-f]{32}$/.test(t)) {
    body = <><h1 className="text-3xl font-black">Lien invalide</h1><p className="mt-3 text-stone-400">Ce lien a été abîmé ou n’est plus valable. Tu peux couper les annonces d’un artiste depuis ton espace, rubrique « Annonces des artistes ».</p></>;
  } else {
    body = (
      <>
        <h1 className="text-3xl font-black">Ne plus recevoir ses annonces ?</h1>
        <p className="mt-3 text-stone-400">Tu ne recevras plus les annonces de cet artiste, ni dans l’application ni par e-mail. Tu restes abonné à sa page.</p>
        <form action={mute} className="mt-6">
          <input type="hidden" name="u" value={u} /><input type="hidden" name="a" value={a} /><input type="hidden" name="t" value={t} />
          <button type="submit" className="min-h-12 rounded-full bg-[#B8F44A] px-6 font-semibold text-stone-950">Ne plus recevoir ses annonces</button>
        </form>
      </>
    );
  }
  return (
    <main className="mx-auto min-h-[70vh] max-w-xl px-5 py-20 text-white">
      {body}
      <p className="mt-10"><Link href="/" className="text-sm text-stone-400 underline underline-offset-4">Retour à rapgospel.org</Link></p>
    </main>
  );
}
