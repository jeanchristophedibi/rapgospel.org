"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { type CSSProperties, useEffect, useRef } from "react";
import { Reglages } from "./reglages";

export const APP = "https://app.rapgospel.org";

type Lien = { href: string; nom: string; aussi?: string[] };
type Textes = { ouvrir: string; menu: string; fermer: string };

const Logo = () => (
  // eslint-disable-next-line @next/next/no-img-element
  <Link className="logo g" href="/"><img src="/site/logo.png" alt="" width={120} height={103} />Rap Gospel</Link>
);

/** L'en-tête noir du nouveau site. Les libellés arrivent déjà traduits du serveur. Sur téléphone, les liens passent dans un menu plein écran. */
export function Entete({ liens, suite, textes }: { liens: Lien[]; suite: Lien[]; textes: Textes }) {
  const chemin = usePathname() || "/";
  const menu = useRef<HTMLDialogElement>(null);
  const ici = (l: Lien) => ([l.href, ...(l.aussi ?? [])].some((p) => chemin === p || chemin.startsWith(p + "/")) ? "page" : undefined);
  const ferme = () => menu.current?.close();
  useEffect(() => {
    ferme(); // la page a changé
    // L'écran s'élargit (téléphone tourné) : les liens reviennent dans l'en-tête.
    const large = matchMedia("(min-width: 1001px)");
    large.addEventListener("change", ferme);
    return () => large.removeEventListener("change", ferme);
  }, [chemin]);
  return (
    <header className="h nuit">
      <div className="notes" aria-hidden="true"><span>♪</span><span>♫</span><span>♬</span><span>♩</span></div>
      <Logo />
      <nav aria-label="Menu" id="menu">
        {liens.map((l) => <Link key={l.href} href={l.href} aria-current={ici(l)}>{l.nom}</Link>)}
        <Reglages forme="court" />
      </nav>
      <a className="btn" href={APP}>{textes.ouvrir}</a>
      <button type="button" className="bm" aria-haspopup="dialog" aria-label={textes.menu} onClick={() => menu.current?.showModal()}><i /></button>
      {/* Un vrai dialogue : le reste de la page est hors d'atteinte, Échap et le retour d'Android le ferment. Un clic sur un lien aussi, même vers la page où l'on est. */}
      <dialog className="mm nuit" ref={menu} aria-label="Menu" onClick={(e) => { if ((e.target as HTMLElement).closest("a")) ferme(); }}>
        <div className="mh">
          <Logo />
          <button type="button" className="bm x" aria-label={textes.fermer} onClick={ferme}><i /></button>
        </div>
        <nav aria-label="Menu">
          <ul className="g">{liens.map((l, i) => <li key={l.href} style={{ "--i": i } as CSSProperties}><Link href={l.href} aria-current={ici(l)}>{l.nom}</Link></li>)}</ul>
          <ul className="ms">{suite.map((l) => <li key={l.href}><Link href={l.href} aria-current={ici(l)}>{l.nom}</Link></li>)}</ul>
        </nav>
        <div className="mb"><a className="btn p" href={APP}>{textes.ouvrir}</a><Reglages forme="court" /></div>
      </dialog>
    </header>
  );
}
