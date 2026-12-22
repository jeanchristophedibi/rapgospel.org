import Link from "next/link";
import { SectionTitle, useLecteurTheme } from "@/components/lecteur/lecteur";
import type { TrackCredit } from "@/lib/api/track-credits";

const ROLES: Record<string, { fr: string; en: string }> = {
  principal: { fr: "Artiste principal", en: "Main artist" },
  featuring: { fr: "Featuring", en: "Featuring" },
  producer: { fr: "Producteur", en: "Producer" },
  author: { fr: "Auteur", en: "Author" },
  composer: { fr: "Compositeur", en: "Composer" },
};

/** The credits table under a track: one line per role, the track's own artist first. Nothing when the track has no credit. */
export function TrackCredits({ artist, credits, locale, isDark }: { artist: { name: string; username: string }; credits: TrackCredit[]; locale: string; isDark: boolean }) {
  const t = useLecteurTheme(isDark);
  if (credits.length === 0) return null;
  const fr = locale === "fr";
  const byRole = new Map<string, TrackCredit[]>([["principal", [{ role: "principal", ...artist }]]]);
  for (const credit of credits) byRole.set(credit.role, [...(byRole.get(credit.role) ?? []), credit]);
  const head = `pb-2 font-mono text-xs font-normal uppercase tracking-[0.14em] ${t.muted}`;
  return (
    <div>
      <SectionTitle>{fr ? "Crédits" : "Credits"}</SectionTitle>
      <table className="mt-4 w-full max-w-xl text-left">
        <thead>
          <tr className={`border-b ${t.line}`}><th scope="col" className={`${head} w-2/5 pr-4`}>{fr ? "Rôle" : "Role"}</th><th scope="col" className={head}>{fr ? "Nom" : "Name"}</th></tr>
        </thead>
        <tbody>
          {[...byRole].map(([role, people]) => (
            <tr key={role} className={`border-b ${t.line}`}>
              <th scope="row" className={`py-3 pr-4 align-top text-sm font-normal ${t.muted}`}>{ROLES[role]?.[fr ? "fr" : "en"] ?? role}</th>
              <td className="py-3 font-semibold">
                {people.map((person, index) => (
                  <span key={`${person.username}-${person.name}`}>
                    {index > 0 ? ", " : ""}
                    {person.username ? <Link href={`/artists/${person.username}`} className="hover:underline">{person.name}</Link> : person.name}
                  </span>
                ))}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
