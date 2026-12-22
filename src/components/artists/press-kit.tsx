/* eslint-disable @next/next/no-img-element -- plain images: next/image loads them lazily, and a sheet printed at once would come out without them */
import Link from "next/link";
import { PrintButton } from "@/components/artists/print-button";
import { SITE_URL } from "@/lib/site";

type Json = Record<string, unknown>;
export type PressKitData = {
  name: string; photo: string | null; place: string; verified: boolean; bio: string | null;
  followers: number | null; titles: number | null; indexable: boolean;
  tracks: Array<{ slug: string; title: string; cover: string | null; year: string | null }>;
  links: Array<{ label: string; url: string }>;
};

const text = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);
const image = (v: unknown) => (typeof v === "string" ? v : v && typeof v === "object" ? text((v as Json).large) ?? text((v as Json).medium) ?? text((v as Json).small) : null);
const count = (v: unknown) => (typeof v === "number" && v > 0 ? v : null); // a zero tells a reader nothing, so its block stays out

/** The API's GET /artists/{handle}/press, read defensively: a missing field leaves its block out. */
export function readPressKit(data: Json): PressKitData {
  const a = (data.artist ?? {}) as Json;
  return {
    name: text(a.full_name) ?? text(a.username) ?? "Artiste",
    photo: image(a.avatar_url),
    place: [text(a.city), text(a.country)].filter(Boolean).join(", "),
    verified: a.is_featured === true,
    bio: text(a.bio),
    followers: data.show_figures === false ? null : count(a.followers_count),
    titles: data.show_figures === false ? null : count(a.tracks_count),
    indexable: data.indexable !== false,
    tracks: (Array.isArray(data.tracks) ? data.tracks : []).map((t: Json) => ({ slug: String(t.slug ?? ""), title: text(t.title) ?? "", cover: image(t.cover_url), year: text(t.release_date)?.slice(0, 4) ?? null }))
      .filter((t) => t.slug && t.title),
    links: (Array.isArray(data.platform_links) ? data.platform_links : []).map((l: Json) => ({ label: text(l.label) ?? text(l.platform) ?? "Lien", url: text(l.url) ?? "" }))
      .filter((l) => /^https?:\/\//i.test(l.url)),
  };
}

const short = (url: string) => url.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "");
const fr = (n: number) => n.toLocaleString("fr-FR");

/** A white A4 sheet on screen and on paper; only the sheet prints (globals.css, .press-kit). */
export function PressKit({ kit, username }: { kit: PressKitData; username: string }) {
  const page = `${SITE_URL}/artists/${username}`;
  const contact = `/contact?${new URLSearchParams({ sujet: "Press", artiste: kit.name })}`;
  return (
    <main className="min-h-screen bg-stone-200 px-4 py-8 text-stone-950 print:min-h-0 print:bg-white print:p-0">
      <div className="mx-auto mb-4 flex max-w-[210mm] flex-wrap items-center justify-between gap-3 print:hidden">
        <Link href={`/artists/${username}`} className="text-sm font-medium text-stone-700 underline-offset-4 hover:underline">← Page de {kit.name}</Link>
        <PrintButton />
      </div>
      <article className="press-kit mx-auto max-w-[210mm] bg-white p-5 shadow-xl sm:p-[14mm] print:max-w-none print:p-0 print:shadow-none">
        <header className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-6 print:flex-row print:items-center print:gap-6 border-b border-stone-200 pb-6 break-inside-avoid">
          {kit.photo ? <img src={kit.photo} alt="" width={112} height={112} className="h-20 w-20 flex-none rounded-full sm:h-28 sm:w-28 print:h-28 print:w-28 object-cover" /> : null}
          <div className="min-w-0 flex-1">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-stone-500">Dossier de presse · Rap gospel</p>
            <h1 className="mt-1 font-[family-name:var(--font-archivo)] text-3xl font-black italic leading-tight sm:text-4xl print:text-4xl">{kit.name}{kit.verified ? <span className="ml-3 align-middle text-sm font-semibold not-italic text-emerald-700">✓ Artiste vérifié</span> : null}</h1>
            {kit.place ? <p className="mt-1 text-stone-600">{kit.place}</p> : null}
          </div>
          <img src="/logo/logo-white.png" alt="rapgospel.org" width={72} height={72} className="hidden h-14 w-auto flex-none sm:block print:block" />
        </header>

        {kit.bio ? <section className="mt-6 break-inside-avoid"><h2 className="press-title">Biographie</h2><p className="mt-2 whitespace-pre-line leading-7">{kit.bio}</p></section> : null}

        {kit.followers !== null || kit.titles !== null ? (
          <section className="mt-6 flex gap-10 break-inside-avoid" aria-label="Chiffres">
            {kit.followers !== null ? <p><span className="block text-3xl font-black">{fr(kit.followers)}</span><span className="text-sm text-stone-600">abonné{kit.followers > 1 ? "s" : ""} sur rapgospel.org</span></p> : null}
            {kit.titles !== null ? <p><span className="block text-3xl font-black">{fr(kit.titles)}</span><span className="text-sm text-stone-600">titre{kit.titles > 1 ? "s" : ""} à écouter</span></p> : null}
          </section>
        ) : null}

        {kit.tracks.length ? (
          <section className="mt-6"><h2 className="press-title">Titres à écouter</h2>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2 print:grid-cols-2">
              {kit.tracks.map((t) => (
                <li key={t.slug} className="flex items-center gap-3 break-inside-avoid">
                  {t.cover ? <img src={t.cover} alt="" width={56} height={56} className="h-14 w-14 flex-none rounded-md object-cover" /> : <span className="h-14 w-14 flex-none rounded-md bg-stone-200" aria-hidden="true" />}
                  <span className="min-w-0"><a href={`${SITE_URL}/tracks/${t.slug}`} className="block truncate font-semibold hover:underline">{t.title}</a>
                    <span className="block truncate text-xs text-stone-500">{[t.year, short(`${SITE_URL}/tracks/${t.slug}`)].filter(Boolean).join(" · ")}</span></span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {kit.links.length ? (
          <section className="mt-6 break-inside-avoid"><h2 className="press-title">Sur les plateformes</h2>
            <ul className="mt-2 grid grid-cols-2 gap-x-6 gap-y-1 text-sm">
              {kit.links.map((l) => <li key={l.url} className="truncate"><span className="font-semibold">{l.label}</span> · <a href={l.url} className="text-stone-600 hover:underline">{short(l.url)}</a></li>)}
            </ul>
          </section>
        ) : null}

        <section className="mt-6 rounded-xl bg-stone-100 p-4 break-inside-avoid print:border print:border-stone-300 print:bg-white">
          <h2 className="press-title">Contact</h2>
          <p className="mt-1 text-sm text-stone-700">Pour un concert, une interview ou un partenariat, écris à l’équipe Rap Gospel, qui transmet à {kit.name}.</p>
          <a href={`${SITE_URL}${contact}`} className="mt-2 inline-block font-semibold underline underline-offset-4 print:no-underline">Contacter l’artiste · {short(`${SITE_URL}/contact`)}</a>
        </section>

        <footer className="mt-8 border-t border-stone-200 pt-3 text-xs text-stone-500">Dossier de presse de {kit.name} · {short(page)}</footer>
      </article>
    </main>
  );
}
