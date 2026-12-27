"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Reglages } from "./reglages";

export const APP = "https://app.rapgospel.org";

/** L'en-tête noir du nouveau site. Les libellés arrivent déjà traduits du serveur. */
export function Entete({ liens, ouvrir }: { liens: { href: string; nom: string; aussi?: string[] }[]; ouvrir: string }) {
  const chemin = usePathname() || "/";
  const ici = (l: { href: string; aussi?: string[] }) => [l.href, ...(l.aussi ?? [])].some((p) => chemin === p || chemin.startsWith(p + "/"));
  return (
    <header className="h nuit">
      <div className="notes" aria-hidden="true"><span>♪</span><span>♫</span><span>♬</span><span>♩</span></div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <Link className="logo g" href="/"><img src="/site/logo.png" alt="" width={120} height={103} />Rap Gospel</Link>
      <nav aria-label="Menu" id="menu">
        {liens.map((l) => <Link key={l.href} href={l.href} aria-current={ici(l) ? "page" : undefined}>{l.nom}</Link>)}
        <Reglages forme="court" />
      </nav>
      <a className="btn" href={APP}>{ouvrir}</a>
    </header>
  );
}
