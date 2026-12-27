"use client";

import Link from "next/link";
import { useState } from "react";
import { Disque } from "./images";

const simple = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
export type AChercher = { href: string; titre: string; sous: string; photo: string; nom: string; cle: string };

/** La recherche de l'accueil : artistes, titres et invités, filtrés sur place. */
export function Recherche({ fonds, textes }: { fonds: AChercher[]; textes: { nom: string; aide: string; rien: string } }) {
  const [v, setV] = useState("");
  const q = simple(v.trim());
  const trouves = q ? fonds.filter((f) => simple(f.cle).includes(q)).slice(0, 10) : [];
  return (
    <div className="cherche">
      <input id="q" type="search" aria-label={textes.nom} placeholder={textes.aide} autoComplete="off" value={v} onChange={(e) => setV(e.target.value)} onKeyDown={(e) => { if (e.key === "Escape") setV(""); }} />
      <div id="res" hidden={!q} aria-live="polite">
        {trouves.map((f) => (
          <Link key={f.href} className="l" style={{ gridTemplateColumns: "56px 1fr" }} href={f.href}>
            <Disque src={f.photo} nom={f.nom} />
            <span><b>{f.titre}</b><small>{f.sous}</small></span>
          </Link>
        ))}
        {q && !trouves.length ? <p>{textes.rien}</p> : null}
      </div>
    </div>
  );
}
